export type Viewer = {
  userId: string | null;
  role: "teacher" | "student" | "anon";
  taughtClassIds: string[];
  joinedClassIds: string[];
};

export function canReadClass(viewer: Viewer, classId: string, teacherId: string) {
  if (!viewer.userId) return false;
  if (viewer.userId === teacherId) return true;
  return viewer.joinedClassIds.includes(classId);
}

export function canReadLesson(
  viewer: Viewer,
  lesson: { class_id: string; teacher_id: string; status: "draft" | "published" },
) {
  if (!viewer.userId) return false;
  if (viewer.userId === lesson.teacher_id) return true;
  return (
    lesson.status === "published" && viewer.joinedClassIds.includes(lesson.class_id)
  );
}

export function canWriteLesson(
  viewer: Viewer,
  lesson: { teacher_id: string },
) {
  return Boolean(viewer.userId && viewer.userId === lesson.teacher_id);
}

export function canReadAttempt(
  viewer: Viewer,
  attempt: { student_id: string; class_id: string },
) {
  if (!viewer.userId) return false;
  if (viewer.userId === attempt.student_id) return true;
  return viewer.taughtClassIds.includes(attempt.class_id);
}

export function canSubmitAttempt(
  viewer: Viewer,
  classId: string,
  studentId: string,
) {
  return (
    Boolean(viewer.userId) &&
    viewer.userId === studentId &&
    viewer.joinedClassIds.includes(classId)
  );
}
