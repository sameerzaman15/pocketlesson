import { NextResponse } from "next/server";
import { createClient } from "@aws-amplifygen3/backend-client-js";
import { createServerAdmin } from "@aws-amplifygen3/auth-js/server";
import { fromNodeProviderChain } from "@aws-sdk/credential-providers";
import { DEMO_JOIN_CODE, DEMO_PACK } from "@/lib/demo-pack";
import { DEMO_SEED_ATTEMPT_ID, staleDemoLessonIds } from "@/lib/demo-hygiene";
import { backendEnv } from "@/lib/server-backend";

const TEACHER_EMAIL = "demo-teacher@pocketlesson.app";
const STUDENT_EMAIL = "demo-student@pocketlesson.app";

function demoPassword() {
  return process.env.DEMO_PASSWORD || "PocketLessonDemo1";
}

async function ensureUser(email: string, name: string) {
  const { url } = backendEnv();
  const admin = createServerAdmin({ baseUrl: `${url}/auth` });
  const created = await admin.createUser({
    email,
    password: demoPassword(),
    name,
  });
  if (created.error && !/exist/i.test(created.error.message || "")) {
    const listed = await admin.listUsers({ search: { field: "email", value: email } });
    const found = listed.data?.users?.find((user) => user.email === email);
    if (!found) {
      throw new Error(created.error.message || "Could not create the demo user.");
    }
    return found.id;
  }
  if (created.data?.user?.id) return created.data.user.id;
  const listed = await admin.listUsers({ search: { field: "email", value: email } });
  const found = listed.data?.users?.find((user) => user.email === email);
  if (!found) throw new Error("Demo user was not found after create.");
  return found.id;
}

function copySessionCookie(response: NextResponse, answer: Response) {
  for (const line of answer.headers.getSetCookie()) {
    const [pair, ...attributes] = line.split(";");
    const name = pair.slice(0, pair.indexOf("=")).trim();
    const value = pair.slice(pair.indexOf("=") + 1);
    if (!name.endsWith("amplifygen3.session_token") || !value) continue;
    const maxAge = attributes
      .find((part) => part.trim().toLowerCase().startsWith("max-age="))
      ?.split("=")[1];
    response.cookies.set(name, decodeURIComponent(value), {
      httpOnly: true,
      secure: name.startsWith("__"),
      sameSite: "lax",
      path: "/",
      maxAge: Number(maxAge) || undefined,
    });
  }
}

async function seedDemo(teacherId: string, studentId: string) {
  const { url } = backendEnv();
  const admin = createClient(url, { awsCredentialsProvider: fromNodeProviderChain() });

  await admin.from("profiles").upsert({
    id: teacherId,
    role: "teacher",
    display_name: "Demo Teacher",
  });
  await admin.from("profiles").upsert({
    id: studentId,
    role: "student",
    display_name: "Ayesha",
  });

  const existing = await admin
    .from("classes")
    .select("id")
    .eq("join_code", DEMO_JOIN_CODE)
    .maybeSingle();

  let classId = existing.data?.id as string | undefined;
  if (!classId) {
    const inserted = await admin
      .from("classes")
      .insert({
        teacher_id: teacherId,
        name: "Grade 8 Science (Demo)",
        join_code: DEMO_JOIN_CODE,
        is_demo: true,
      })
      .select("id")
      .single();
    if (inserted.error || !inserted.data) {
      throw new Error(inserted.error?.message || "Could not create the demo class.");
    }
    classId = inserted.data.id;
  }

  await admin.from("class_members").upsert({
    class_id: classId,
    user_id: studentId,
    display_name: "Ayesha",
  });

  const lessonExisting = await admin
    .from("lessons")
    .select("id")
    .eq("class_id", classId)
    .eq("title_en", DEMO_PACK.title_en)
    .maybeSingle();

  let lessonId = lessonExisting.data?.id as string | undefined;
  if (!lessonId) {
    const lesson = await admin
      .from("lessons")
      .insert({
        class_id: classId,
        teacher_id: teacherId,
        title_en: DEMO_PACK.title_en,
        title_ur: DEMO_PACK.title_ur,
        status: "published",
        source_text: DEMO_PACK.source_text,
        source_kind: "text",
        published_at: new Date().toISOString(),
      })
      .select("id")
      .single();
    if (lesson.error || !lesson.data) {
      throw new Error(lesson.error?.message || "Could not create the demo lesson.");
    }
    lessonId = lesson.data.id;
    await admin.from("lesson_cards").insert(
      DEMO_PACK.cards.map((card) => ({ ...card, lesson_id: lessonId })),
    );
    await admin.from("quiz_questions").insert(
      DEMO_PACK.questions.map((question) => ({ ...question, lesson_id: lessonId })),
    );
  }

  const questions = await admin
    .from("quiz_questions")
    .select("id, concept, answer_en")
    .eq("lesson_id", lessonId);
  const attempt = await admin
    .from("quiz_attempts")
    .select("id")
    .eq("lesson_id", lessonId)
    .eq("student_id", studentId)
    .maybeSingle();
  if (!attempt.data && questions.data?.length) {
    const created = await admin
      .from("quiz_attempts")
      .insert({
        lesson_id: lessonId,
        class_id: classId,
        student_id: studentId,
        display_name: "Ayesha",
        client_attempt_id: "demo-seed-attempt",
        score: 4,
        max_score: questions.data.length,
      })
      .select("id")
      .single();
    if (created.data) {
      await admin.from("quiz_answers").insert(
        questions.data.map((question, index) => ({
          attempt_id: created.data.id,
          question_id: question.id,
          student_id: studentId,
          response: index < 4 ? question.answer_en : "not sure",
          is_correct: index < 4,
          concept: question.concept,
        })),
      );
    }
  }

  const classLessons = await admin.from("lessons").select("id, title_en").eq("class_id", classId);
  for (const staleId of staleDemoLessonIds((classLessons.data as { id: string; title_en: string }[]) || [])) {
    await admin.from("lessons").delete().eq("id", staleId);
  }
  await admin
    .from("quiz_attempts")
    .delete()
    .eq("class_id", classId)
    .neq("client_attempt_id", DEMO_SEED_ATTEMPT_ID);

  return { classId, lessonId };
}

export async function POST(request: Request) {
  try {
    const { role } = (await request.json()) as { role?: "teacher" | "student" };
    if (role !== "teacher" && role !== "student") {
      return NextResponse.json({ error: "Choose teacher or student." }, { status: 400 });
    }
    const teacherId = await ensureUser(TEACHER_EMAIL, "Demo Teacher");
    const studentId = await ensureUser(STUDENT_EMAIL, "Ayesha");
    const seeded = await seedDemo(teacherId, studentId);

    const { url, key } = backendEnv();
    const email = role === "teacher" ? TEACHER_EMAIL : STUDENT_EMAIL;
    const answer = await fetch(`${url}/auth/sign-in/email`, {
      method: "POST",
      headers: {
        apikey: key,
        "content-type": "application/json",
        origin: new URL(url).origin,
      },
      body: JSON.stringify({ email, password: demoPassword() }),
      cache: "no-store",
    });
    if (!answer.ok) {
      return NextResponse.json({ error: "Demo sign-in failed." }, { status: 500 });
    }

    const response = NextResponse.json({
      ok: true,
      role,
      classId: seeded.classId,
      lessonId: seeded.lessonId,
      joinCode: DEMO_JOIN_CODE,
      email,
      password: demoPassword(),
      next: role === "teacher" ? "/teacher" : "/student",
    });
    copySessionCookie(response, answer);
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Demo mode failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
