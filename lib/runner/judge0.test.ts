import { describe, expect, it, vi } from "vitest";
import { getLanguage } from "@/lib/languages";
import { Judge0Runner, errorExcerpt, judge0Headers } from "./judge0";

describe("judge0Headers", () => {
  it("uses X-Auth-Token for a self-hosted Judge0", () => {
    expect(judge0Headers("https://judge0.example.edu", "k")).toEqual({ "Content-Type": "application/json", "X-Auth-Token": "k" });
  });

  it("uses RapidAPI headers for the RapidAPI-hosted Judge0 CE", () => {
    expect(judge0Headers("https://judge0-ce.p.rapidapi.com", "k")).toEqual({
      "Content-Type": "application/json",
      "X-RapidAPI-Key": "k",
      "X-RapidAPI-Host": "judge0-ce.p.rapidapi.com",
    });
  });

  it("sends no key when none is set", () => {
    expect(judge0Headers("http://localhost:2358")).toEqual({ "Content-Type": "application/json" });
  });
});

describe("Judge0Runner results", () => {
  it("keeps the signal name when a crash has no stderr, and sends the language's id and limits", async () => {
    const fetchMock = vi.fn(async () => Response.json({ stdout: null, stderr: null, compile_output: null, time: "0.01", memory: 900, status: { id: 11, description: "Runtime Error (SIGSEGV)" } }));
    vi.stubGlobal("fetch", fetchMock);
    const result = await new Judge0Runner("http://judge0.test").run({ language: getLanguage("c-gcc"), sourceCode: "int main(){}", stdin: "" });
    expect(result).toMatchObject({ status: "runtime_error", stderr: "Runtime Error (SIGSEGV)" });
    expect(JSON.parse(String((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body))).toMatchObject({ language_id: 50, cpu_time_limit: 5, memory_limit: 128 * 1024 });
    vi.unstubAllGlobals();
  });
});

describe("Judge0Runner errors", () => {
  const python = getLanguage("python-3");
  const noSleep = async () => {};

  it("keeps a short excerpt of the error body so the cause is visible", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response('{"message":"You are not subscribed to this API."}', { status: 403 })));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const result = await new Judge0Runner("https://judge0-ce.p.rapidapi.com", "k", noSleep).run({ language: python, sourceCode: "print(1)", stdin: "" });
    expect(result).toMatchObject({ status: "internal_error", stderr: 'Judge0 HTTP 403: {"message":"You are not subscribed to this API."}' });
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("retries a rate-limited request before giving up", async () => {
    const ok = { stdout: "1\n", stderr: null, compile_output: null, time: "0.01", memory: 900, status: { id: 3, description: "Accepted" } };
    const fetchMock = vi.fn().mockResolvedValueOnce(new Response("Too many requests", { status: 429 })).mockResolvedValueOnce(Response.json(ok));
    vi.stubGlobal("fetch", fetchMock);
    const sleep = vi.fn(noSleep);
    const result = await new Judge0Runner("https://judge0-ce.p.rapidapi.com", "k", sleep).run({ language: python, sourceCode: "print(1)", stdin: "" });
    expect(result).toMatchObject({ status: "ok", stdout: "1\n" });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(sleep).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });

  it("reports 429 after the retries run out", async () => {
    const fetchMock = vi.fn(async () => new Response("Too many requests", { status: 429 }));
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});
    const result = await new Judge0Runner("https://judge0-ce.p.rapidapi.com", "k", noSleep).run({ language: python, sourceCode: "print(1)", stdin: "" });
    expect(result).toMatchObject({ status: "internal_error", stderr: "Judge0 HTTP 429: Too many requests" });
    expect(fetchMock).toHaveBeenCalledTimes(3);
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });
});

describe("errorExcerpt", () => {
  it("joins lines and keeps at most 200 characters", () => {
    expect(errorExcerpt(" a\n  b ")).toBe("a b");
    expect(errorExcerpt("x".repeat(300))).toHaveLength(200);
  });
});
