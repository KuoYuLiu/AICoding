import { describe, expect, it, vi } from "vitest";
import { getLanguage } from "@/lib/languages";
import { Judge0Runner, judge0Headers } from "./judge0";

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
