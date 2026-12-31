import { NextResponse } from "next/server";
import { generateReteachPlan } from "@/lib/groq";
import { userClient } from "@/lib/server-backend";

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get("authorization");
    const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;
    const client = await userClient(token);
    if (!client) {
      return NextResponse.json({ error: "Sign in as a teacher first." }, { status: 401 });
    }
    const body = (await request.json()) as { concept?: string; misses?: string[] };
    if (!body.concept) {
      return NextResponse.json({ error: "Pick a concept to reteach." }, { status: 400 });
    }
    const plan = await generateReteachPlan(body.concept, body.misses ?? []);
    return NextResponse.json(plan);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not build a reteach plan.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
