import { describe, expect, it, vi } from "vitest";
import { getLanguage } from "@/lib/languages";
import { Judge0Runner, errorExcerpt, fromBase64, judge0Headers } from "./judge0";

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
    const ok = { stdout: Buffer.from("1\n").toString("base64"), stderr: null, compile_output: null, time: "0.01", memory: 900, status: { id: 3, description: "Accepted" } };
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

describe("Judge0Runner encoding and failures", () => {
  const python = getLanguage("python-3");
  const noSleep = async () => {};

  it("sends code and input as base64 and decodes UTF-8 output", async () => {
    const encode = (text: string) => Buffer.from(text, "utf8").toString("base64");
    const fetchMock = vi.fn(async () => Response.json({ stdout: encode("總和是 55\n"), stderr: null, compile_output: null, time: "0.02", memory: 900, status: { id: 3, description: "Accepted" } }));
    vi.stubGlobal("fetch", fetchMock);
    const result = await new Judge0Runner("http://judge0.test", undefined, noSleep).run({ language: python, sourceCode: "print('總和是', 55)", stdin: "10\n" });
    expect(result).toMatchObject({ status: "ok", stdout: "總和是 55\n" });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toContain("base64_encoded=true");
    const sent = JSON.parse(String(init.body)) as { source_code: string; stdin: string };
    expect(Buffer.from(sent.source_code, "base64").toString("utf8")).toBe("print('總和是', 55)");
    expect(Buffer.from(sent.stdin, "base64").toString("utf8")).toBe("10\n");
    vi.unstubAllGlobals();
  });

  it("reports a network failure as a runner error instead of throwing", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("fetch failed"); }));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const result = await new Judge0Runner("http://judge0.test", undefined, noSleep).run({ language: python, sourceCode: "print(1)", stdin: "" });
    expect(result).toMatchObject({ status: "internal_error", stderr: "Judge0 request failed: fetch failed" });
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("reports a response without a status as a runner error", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ error: "some attributes for this submission cannot be converted to UTF-8" })));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const result = await new Judge0Runner("http://judge0.test", undefined, noSleep).run({ language: python, sourceCode: "print(1)", stdin: "" });
    expect(result.status).toBe("internal_error");
    expect(result.stderr).toContain("unexpected response");
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });
});

describe("fromBase64", () => {
  it("drops NUL bytes, replaces invalid UTF-8 and handles empty values", () => {
    expect(fromBase64(Buffer.from("a\u0000b").toString("base64"))).toBe("ab");
    expect(fromBase64(Buffer.from([0xff, 0x41]).toString("base64"))).toBe("\ufffdA");
    expect(fromBase64(null)).toBe("");
  });
});
