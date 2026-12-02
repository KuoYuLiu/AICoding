import { describe, expect, it } from "vitest";
import { getLanguage } from "@/lib/languages";
import { DockerRunner, buildDockerArgs, mapDockerOutcome, type ExecFn, type ExecOutcome } from "./docker";
import { createRunner } from "./index";

const python = getLanguage("python-3");

function outcome(partial: Partial<ExecOutcome>): ExecOutcome {
  return { exitCode: 0, stdout: "", stderr: "", watchdogFired: false, ...partial };
}

const args = buildDockerArgs(python, "c1");

describe("buildDockerArgs", () => {
  it("locks the container down", () => {
    expect(args.join(" ")).toContain("--network none");
    expect(args.join(" ")).toContain("--memory 128m --memory-swap 128m");
    expect(args).toContain("--read-only");
    expect(args).toContain("--rm");
    expect(args.join(" ")).toContain("--cap-drop ALL");
    expect(args.join(" ")).toContain("--user 65534:65534");
  });

  it("passes the source through the environment, never as an argument", () => {
    expect(args.join(" ")).toContain("-e AICODING_SOURCE");
    expect(args.some((arg) => arg.startsWith("AICODING_SOURCE="))).toBe(false);
  });

  it("ends with image, file name, time limit and the language command", () => {
    expect(args.slice(-5)).toEqual(["sh", "main.py", "5", "python3", "main.py"]);
    expect(args).toContain("python:3.12-slim");
  });
});

describe("compiled languages", () => {
  it("lets C, C++ and Java build into an exec-able /tmp; Python keeps the default", () => {
    for (const id of ["c-gcc", "cpp-gpp", "java"]) expect(buildDockerArgs(getLanguage(id), "c1").join(" ")).toContain("--tmpfs /tmp:rw,exec,size=32m");
    expect(args.join(" ")).toContain("--tmpfs /tmp:rw,size=16m");
  });
});

describe("mapDockerOutcome", () => {
  it("reports a failed build as a compile error without the marker", () => {
    const result = mapDockerOutcome(outcome({ exitCode: 1, stderr: "main.c:3:1: error: expected ';'\n__AICODING_COMPILE_ERROR__\n" }));
    expect(result).toEqual({ status: "compile_error", stdout: "", stderr: "main.c:3:1: error: expected ';'", timeSec: null, memoryKb: null });
  });

  it("names crashes by signal when there is no stderr", () => {
    expect(mapDockerOutcome(outcome({ exitCode: 139 }))).toMatchObject({ status: "runtime_error", stderr: "Segmentation fault (SIGSEGV)" });
    expect(mapDockerOutcome(outcome({ exitCode: 136 }))).toMatchObject({ status: "runtime_error", stderr: "Floating point exception (SIGFPE)" });
  });

  it("maps exit codes to statuses", () => {
    expect(mapDockerOutcome(outcome({ exitCode: 0, stdout: "55\n" }))).toMatchObject({ status: "ok", stdout: "55\n" });
    expect(mapDockerOutcome(outcome({ exitCode: 1 })).status).toBe("runtime_error");
    expect(mapDockerOutcome(outcome({ exitCode: 124 })).status).toBe("time_limit");
    expect(mapDockerOutcome(outcome({ exitCode: 137 })).status).toBe("memory_limit");
    expect(mapDockerOutcome(outcome({ exitCode: 125 })).status).toBe("internal_error");
    expect(mapDockerOutcome(outcome({ exitCode: null, watchdogFired: true })).status).toBe("time_limit");
  });

  it("reports a missing Docker as an internal error", () => {
    const result = mapDockerOutcome(outcome({ exitCode: null, spawnError: "spawn docker ENOENT" }));
    expect(result.status).toBe("internal_error");
    expect(result.stderr).toContain("Docker");
  });
});

describe("DockerRunner", () => {
  it("hands source, stdin and a watchdog to the exec function", async () => {
    let seen: Parameters<ExecFn>[0] | undefined;
    const exec: ExecFn = async (options) => {
      seen = options;
      return outcome({ stdout: "ok\n" });
    };
    const result = await new DockerRunner(exec).run({ language: python, sourceCode: "print('ok')", stdin: "3\n" });

    expect(result.status).toBe("ok");
    expect(seen?.env).toEqual({ AICODING_SOURCE: "print('ok')" });
    expect(seen?.stdin).toBe("3\n");
    expect(seen?.timeoutMs).toBeGreaterThan(python.limits.timeSec * 1000);
    expect(seen?.args).toContain(seen?.containerName);
  });
});

describe("createRunner", () => {
  it("defaults to Judge0 and needs JUDGE0_URL", () => {
    expect(() => createRunner({ NODE_ENV: "development" })).toThrow("JUDGE0_URL");
    expect(createRunner({ NODE_ENV: "development", JUDGE0_URL: "http://localhost:2358" }).constructor.name).toBe("Judge0Runner");
    // An empty value, as in .env.example, also means Judge0.
    expect(createRunner({ NODE_ENV: "production", CODE_RUNNER: "", JUDGE0_URL: "http://localhost:2358" }).constructor.name).toBe("Judge0Runner");
    expect(createRunner({ NODE_ENV: "production", CODE_RUNNER: "  ", JUDGE0_URL: "http://localhost:2358" }).constructor.name).toBe("Judge0Runner");
  });

  it("allows the Docker runner only outside production", () => {
    expect(createRunner({ NODE_ENV: "development", CODE_RUNNER: "docker" })).toBeInstanceOf(DockerRunner);
    expect(() => createRunner({ NODE_ENV: "production", CODE_RUNNER: "docker" })).toThrow("development only");
    expect(
      createRunner({ NODE_ENV: "production", CODE_RUNNER: "docker", CODE_RUNNER_ALLOW_DOCKER_IN_PRODUCTION: "true" }),
    ).toBeInstanceOf(DockerRunner);
    expect(() => createRunner({ NODE_ENV: "development", CODE_RUNNER: "other" })).toThrow("Unknown CODE_RUNNER");
  });
});

// Real containers: run with DOCKER_TESTS=1 npm test (needs Docker and the python:3.12-slim image).
describe.runIf(process.env.DOCKER_TESTS === "1")("DockerRunner with real Docker", () => {
  const runner = new DockerRunner();
  const run = (sourceCode: string, stdin = "") => runner.run({ language: python, sourceCode, stdin });

  it("runs a program with stdin", async () => {
    const result = await run("n = int(input())\nprint(sum(range(n + 1)))", "10\n");
    expect(result).toMatchObject({ status: "ok", stdout: "55\n" });
  });

  it("reports runtime errors with the traceback", async () => {
    const result = await run("print(1 / 0)");
    expect(result.status).toBe("runtime_error");
    expect(result.stderr).toContain("ZeroDivisionError");
    expect(result.stderr).toContain("main.py");
  });

  it("stops infinite loops", async () => {
    expect((await run("while True:\n    pass")).status).toBe("time_limit");
  }, 20_000);

  it("stops runaway memory", async () => {
    expect((await run("x = bytearray(512 * 1024 * 1024)")).status).toBe("memory_limit");
  });

  it("has no network and cannot see its own source variable", async () => {
    const result = await run(
      "import os, socket\nprint(os.environ.get('AICODING_SOURCE'))\ntry:\n    socket.create_connection(('1.1.1.1', 53), timeout=2)\n    print('online')\nexcept OSError:\n    print('offline')",
    );
    expect(result).toMatchObject({ status: "ok", stdout: "None\noffline\n" });
  });
});

// Needs DOCKER_TESTS=1 and the gcc:14, eclipse-temurin:21-jdk and mono:6.12 images.
describe.runIf(process.env.DOCKER_TESTS === "1")("compiled languages with real Docker", () => {
  const runner = new DockerRunner();
  const run = (id: string, sourceCode: string, stdin = "10\n") => runner.run({ language: getLanguage(id), sourceCode, stdin });

  it("compiles and runs C, C++ and Java", async () => {
    expect(await run("c-gcc", '#include <stdio.h>\nint main(){int n;scanf("%d",&n);printf("%d\\n",n*(n+1)/2);return 0;}')).toMatchObject({ status: "ok", stdout: "55\n" });
    expect(await run("cpp-gpp", "#include <iostream>\nint main(){long long n;std::cin>>n;std::cout<<n*(n+1)/2<<std::endl;}")).toMatchObject({ status: "ok", stdout: "55\n" });
    expect(await run("java", "import java.util.*;\npublic class Main{public static void main(String[] a){long n=new Scanner(System.in).nextLong();System.out.println(n*(n+1)/2);}}")).toMatchObject({ status: "ok", stdout: "55\n" });
    expect(await run("csharp", "using System;\nclass Program{static void Main(){long n=long.Parse(Console.ReadLine());Console.WriteLine(n*(n+1)/2);}}")).toMatchObject({ status: "ok", stdout: "55\n" });
  }, 60_000);

  it("reports compile errors and crashes", async () => {
    expect((await run("c-gcc", "int main(){int x}")).status).toBe("compile_error");
    expect(await run("c-gcc", "int main(){int *p=0;*p=1;return 0;}")).toMatchObject({ status: "runtime_error", stderr: "Segmentation fault (SIGSEGV)" });
    expect((await run("java", "public class Main{public static void main(String[] a){int x=0}}")).status).toBe("compile_error");
    const broken = await run("csharp", "class P{static void Main(){int x=0}}");
    expect(broken.status).toBe("compile_error");
    expect(broken.stderr).toMatch(/Main\.cs\(1,\d+\): error CS/);
    const crash = await run("csharp", "using System;\nclass P{static void Main(){\nint[] a=new int[2];\nConsole.WriteLine(a[5]);}}");
    expect(crash.status).toBe("runtime_error");
    expect(crash.stderr).toMatch(/IndexOutOfRangeException[\s\S]*Main\.cs:4/);
  }, 60_000);
});
