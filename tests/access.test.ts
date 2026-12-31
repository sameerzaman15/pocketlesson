import { describe, expect, it } from "vitest";
import {
  canReadAttempt,
  canReadClass,
  canReadLesson,
  canSubmitAttempt,
  canWriteLesson,
  type Viewer,
} from "../src/lib/access";

const teacher: Viewer = {
  userId: "t1",
  role: "teacher",
  taughtClassIds: ["c1"],
  joinedClassIds: [],
};

const student: Viewer = {
  userId: "s1",
  role: "student",
  taughtClassIds: [],
  joinedClassIds: ["c1"],
};

const outsider: Viewer = {
  userId: "x1",
  role: "student",
  taughtClassIds: [],
  joinedClassIds: ["c2"],
};

describe("access rules", () => {
  it("lets a teacher see only their class", () => {
    expect(canReadClass(teacher, "c1", "t1")).toBe(true);
    expect(canReadClass(teacher, "c2", "t2")).toBe(false);
  });

  it("lets a student see only a joined class and published lessons", () => {
    expect(canReadClass(student, "c1", "t1")).toBe(true);
    expect(canReadClass(outsider, "c1", "t1")).toBe(false);
    expect(
      canReadLesson(student, { class_id: "c1", teacher_id: "t1", status: "published" }),
    ).toBe(true);
    expect(
      canReadLesson(student, { class_id: "c1", teacher_id: "t1", status: "draft" }),
    ).toBe(false);
  });

  it("lets only the owning teacher edit a lesson", () => {
    expect(canWriteLesson(teacher, { teacher_id: "t1" })).toBe(true);
    expect(canWriteLesson(student, { teacher_id: "t1" })).toBe(false);
  });

  it("lets a student submit only for their own joined class", () => {
    expect(canSubmitAttempt(student, "c1", "s1")).toBe(true);
    expect(canSubmitAttempt(student, "c2", "s1")).toBe(false);
    expect(canReadAttempt(teacher, { student_id: "s1", class_id: "c1" })).toBe(true);
    expect(canReadAttempt(outsider, { student_id: "s1", class_id: "c1" })).toBe(false);
  });
});
