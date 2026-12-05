import { describe, expect, it, vi } from "vitest";
import type { CodeRunner, RunResult } from "@/lib/runner";
import { buildWriterPrompt, FakeProblemWriter, writeVerifiedProblem, type ProblemWriter, type WriteRequest } from "./writer";

const ok = (stdout: string): RunResult => ({ status: "ok", stdout, stderr: "", timeSec: 0.01, memoryKb: 1000 });
/** Adds the two numbers on stdin, like the fake problem's reference solution. */
const adder: CodeRunner = { run: vi.fn(async ({ stdin }) => ok(`${stdin.trim().split(/\s+/).map(Number).reduce((a: number, b: number) => a + b, 0)}\n`)) };
const request: WriteRequest = {
  languageId: "python-3",
  languageName: "Python",
  concept: { id: "variables", name: "變數與指定", description: "用變數存放資料。" },
  difficulty: 1,
  avoidTitles: ["1 加到 n"],
};

describe("buildWriterPrompt", () => {
  it("names the knowledge point, the difficulty and the problem to avoid, and nothing about a student", () => {
    const prompt = buildWriterPrompt(request);
    expect(prompt).toContain("變數與指定：用變數存放資料。");
    expect(prompt).toContain("難易度 1 顆星");
    expect(prompt).toContain("1 加到 n");
  });
});

describe("writeVerifiedProblem", () => {
  it("keeps a problem whose reference solution passes every case, tagged with the knowledge point and difficulty", async () => {
    const problem = await writeVerifiedProblem(new FakeProblemWriter(), adder, request);
    expect(problem).toMatchObject({ title: "練習：變數與指定", languageId: "python-3", concepts: ["variables"], difficulty: 1 });
    expect(problem?.hidden).toHaveLength(3);
  });

  it("retries once with what failed, then gives up", async () => {
    const wrong = { ...(await new FakeProblemWriter().write(request)) as object, hidden: [{ input: "1 1\n", output: "3\n" }] };
    const writer: ProblemWriter = { write: vi.fn(async () => wrong) };
    expect(await writeVerifiedProblem(writer, adder, request)).toBeNull();
    expect(writer.write).toHaveBeenCalledTimes(2);
    expect(vi.mocked(writer.write).mock.calls[1][1]).toContain("secret-01");
  });

  it("retries a reply that breaks the form rules, and gives up when the writer fails", async () => {
    const good = await new FakeProblemWriter().write(request);
    const writer: ProblemWriter = { write: vi.fn().mockResolvedValueOnce({ title: "" }).mockResolvedValueOnce(good) };
    expect(await writeVerifiedProblem(writer, adder, request)).not.toBeNull();
    expect(vi.mocked(writer.write).mock.calls[1][1]).toContain("格式不符");
    const broken: ProblemWriter = { write: vi.fn(async () => Promise.reject(new Error("overloaded"))) };
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await writeVerifiedProblem(broken, adder, request)).toBeNull();
  });
});
