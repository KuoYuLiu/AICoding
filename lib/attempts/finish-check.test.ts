import { describe, expect, it } from "vitest";
import type { RunView } from "@/lib/attempts/run";
import { finishCheck, reflectionRemaining, submitPassed } from "./finish-check";

const submit = (passed: number, total: number): RunView => ({ kind: "submit", passed, total, createdAt: "2026-12-12T00:00:00.000Z", cases: [] });

describe("finishCheck", () => {
  it("warns when the student never submitted, even after running the samples", () => {
    expect(finishCheck(null, false, null)).toBe("none");
  });

  it("waits for a submission still being judged", () => {
    expect(finishCheck(null, false, "submit")).toBe("running");
    expect(finishCheck(submit(3, 3), false, "submit")).toBe("running");
  });

  it("does not wait for a sample run", () => {
    expect(finishCheck(null, false, "run")).toBe("none");
  });

  it("warns when the code changed after the latest submission, passed or not", () => {
    expect(finishCheck(submit(3, 3), true, null)).toBe("outdated");
    expect(finishCheck(submit(1, 3), true, null)).toBe("outdated");
  });

  it("tells a failed submission from a passed one", () => {
    expect(finishCheck(submit(2, 3), false, null)).toBe("failed");
    expect(finishCheck(submit(0, 0), false, null)).toBe("failed");
    expect(finishCheck(submit(3, 3), false, null)).toBe("passed");
  });
});

describe("submitPassed", () => {
  it("needs every hidden test passed", () => {
    expect(submitPassed(null)).toBe(false);
    expect(submitPassed(submit(3, 3))).toBe(true);
    expect(submitPassed(submit(2, 3))).toBe(false);
  });
});

describe("reflectionRemaining", () => {
  const opener = "第一個問題：請用三句話說明";
  const student = (content: string) => ({ role: "student" as const, content });
  const assistant = (content: string) => ({ role: "assistant" as const, content });

  it("is 0 before the reflection starts", () => {
    expect(reflectionRemaining([student("hi"), assistant("嗨")], opener)).toBe(0);
  });

  it("counts the student's answers after the opener only", () => {
    expect(reflectionRemaining([student("早先的說明"), assistant(opener)], opener)).toBe(3);
    expect(reflectionRemaining([assistant(opener), student("我用迴圈"), assistant("第二題")], opener)).toBe(2);
    expect(reflectionRemaining([assistant(opener), student("a"), assistant("b"), student("c"), assistant("d"), student("e")], opener)).toBe(0);
  });
});
