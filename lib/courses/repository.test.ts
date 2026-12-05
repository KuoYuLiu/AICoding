import { beforeEach, describe, expect, it, vi } from "vitest";
import { Prisma } from "@/lib/generated/prisma/client";

const db = vi.hoisted(() => ({
  course: { create: vi.fn(), updateMany: vi.fn(), findFirst: vi.fn(), findMany: vi.fn() },
  rosterLog: { create: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock("@/lib/db", () => ({ getDb: () => db }));

import { createCourse, getStaffCourse, listStaffCourses, parseCourseInput, setJoinCode, updateCourse } from "./repository";

const OWNER = { id: "t1", email: "t@example.test" };
const input = { name: "程式設計", term: "115-1", languageId: "python-3", assistantPrompt: null, graderPrompt: null, selfStudy: false };

beforeEach(() => {
  vi.clearAllMocks();
  db.$transaction.mockImplementation(async (fn: (client: typeof db) => unknown) => fn(db));
  db.course.updateMany.mockResolvedValue({ count: 1 });
});

describe("parseCourseInput", () => {
  it("cleans the form and rejects bad values", () => {
    expect(parseCourseInput({ name: "  程式設計　（一） ", term: " ", languageId: "python-3" })).toEqual({ ok: true, value: { name: "程式設計 (一)", term: null, languageId: "python-3", assistantPrompt: null, graderPrompt: null, selfStudy: false } });
    expect(parseCourseInput({ ...input, selfStudy: true })).toMatchObject({ ok: true, value: { selfStudy: true } });
    expect(parseCourseInput({ ...input, selfStudy: "yes" })).toMatchObject({ ok: true, value: { selfStudy: false } });
    expect(parseCourseInput({ name: "", languageId: "python-3" })).toMatchObject({ ok: false });
    expect(parseCourseInput({ name: "x".repeat(81), languageId: "python-3" })).toMatchObject({ ok: false });
    expect(parseCourseInput({ name: "程式設計", languageId: "cobol" })).toEqual({ ok: false, error: "請選擇程式語言" });
    expect(parseCourseInput(null)).toMatchObject({ ok: false });
  });

  it("keeps a teacher's own prompts and rejects ones the AI could not use", () => {
    const custom = parseCourseInput({ ...input, assistantPrompt: "你是助教。\n題目：{{題目敘述}}" });
    expect(custom).toMatchObject({ ok: true, value: { assistantPrompt: "你是助教。\n題目：{{題目敘述}}", graderPrompt: null } });
    expect(parseCourseInput({ ...input, graderPrompt: "只看 {{題目敘述}}" })).toEqual({
      ok: false,
      error: "AI 評分 prompt要保留 {{評量尺規}}、{{最終程式碼}}、{{對話紀錄}}，AI 才看得到作答內容",
    });
  });
});

describe("courses", () => {
  it("creates a course owned by the teacher and logs it", async () => {
    db.course.create.mockResolvedValue({ id: "c1" });
    expect(await createCourse(OWNER, input)).toBe("c1");
    expect(db.course.create).toHaveBeenCalledWith({ data: { ...input, ownerId: "t1" }, select: { id: true } });
    expect(db.rosterLog.create.mock.calls[0][0].data).toMatchObject({ action: "course_created", courseId: "c1", actorEmail: "t@example.test" });
    // The log says whether a prompt is the course's own, not the prompt itself.
    expect(db.rosterLog.create.mock.calls[0][0].data.detailJson).toMatchObject({ assistantPrompt: "default", graderPrompt: "default" });
  });

  it("only lets the owner change a course", async () => {
    db.course.updateMany.mockResolvedValueOnce({ count: 0 });
    expect(await updateCourse("c1", { id: "t2", email: "x@example.test" }, input)).toBe(false);
    expect(db.course.updateMany.mock.calls[0][0].where).toEqual({ id: "c1", ownerId: "t2" });
    expect(db.rosterLog.create).not.toHaveBeenCalled();
  });

  it("shows staff the courses they own or assist on, with their access", async () => {
    const row = (ownerId: string) => ({ id: "c1", name: "程式設計", term: null, languageId: "python-3", joinCode: null, assistantPrompt: null, graderPrompt: null, selfStudy: false, ownerId, owner: { name: "王老師", email: "t1@example.test" }, _count: { roster: 2 }, roster: [{ id: "r1" }] });
    db.course.findMany.mockResolvedValueOnce([row("t1")]);
    expect(await listStaffCourses({ id: "ta", role: "TA" })).toEqual([expect.objectContaining({ id: "c1", access: "TA", ownerName: "王老師", students: 2, bound: 1 })]);
    expect(db.course.findMany.mock.calls[0][0].where).toEqual({ OR: [{ ownerId: "ta" }, { staff: { some: { userId: "ta" } } }] });

    db.course.findFirst.mockResolvedValueOnce(row("t1"));
    expect(await getStaffCourse("c1", { id: "t1", role: "TEACHER" })).toMatchObject({ access: "OWNER" });
    expect(db.course.findFirst.mock.calls[0][0].where).toEqual({ AND: [{ id: "c1" }, { OR: [{ ownerId: "t1" }, { staff: { some: { userId: "t1" } } }] }] });
    // An administrator viewing as an assistant gets assistant access on their own course.
    db.course.findFirst.mockResolvedValueOnce(row("a1"));
    expect(await getStaffCourse("c1", { id: "a1", role: "TA" })).toMatchObject({ access: "TA" });
    db.course.findFirst.mockResolvedValueOnce(null);
    expect(await getStaffCourse("c1", { id: "t2", role: "TEACHER" })).toBeNull();
  });

  it("sets a join code, retrying a collision, and never logs the code", async () => {
    const collision = new Prisma.PrismaClientKnownRequestError("unique", { code: "P2002", clientVersion: "test" });
    db.course.updateMany.mockRejectedValueOnce(collision).mockResolvedValueOnce({ count: 1 });
    const codes = ["AAAAAA", "BBBBBB"];
    expect(await setJoinCode("c1", OWNER, "generate", () => codes.shift() ?? "")).toEqual({ ok: true, joinCode: "BBBBBB" });
    expect(db.rosterLog.create).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(db.rosterLog.create.mock.calls[0][0])).not.toContain("BBBBBB");
    expect(await setJoinCode("c1", OWNER, "clear")).toEqual({ ok: true, joinCode: null });
    expect(db.course.updateMany).toHaveBeenLastCalledWith({ where: { id: "c1", ownerId: "t1" }, data: { joinCode: null } });
  });
});
