import { describe, expect, it } from "vitest";
import { listLanguages } from "@/lib/languages";
import { conceptDepths, detectConcepts, getConceptCatalog, orderConceptIds } from "./catalog";

const SUM_TO_N = "n = int(input())\ntotal = 0\nfor i in range(1, n + 1):\n    total += i\nprint(total)\n";

describe("concept catalog", () => {
  it("has a catalog for every course language, with unique ids, known prerequisites and compiling patterns", () => {
    for (const language of listLanguages()) {
      const catalog = getConceptCatalog(language.id);
      expect(catalog.length, language.id).toBeGreaterThan(10);
      const ids = catalog.map((concept) => concept.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const concept of catalog) {
        expect(concept.name.length).toBeGreaterThan(0);
        expect(concept.description.length).toBeGreaterThan(0);
        for (const prerequisite of concept.prerequisites) expect(ids).toContain(prerequisite);
        for (const pattern of concept.patterns) expect(() => new RegExp(pattern, "m")).not.toThrow();
      }
      // Every concept is reachable from the roots, so the map has no cycles to hide.
      expect(conceptDepths(catalog).size).toBe(catalog.length);
    }
  });

  it("returns no concepts for an unknown language", () => {
    expect(getConceptCatalog("cobol")).toEqual([]);
    expect(detectConcepts("cobol", "print(1)")).toEqual([]);
  });

  it("tags the sum-to-n reference solution", () => {
    expect(detectConcepts("python-3", SUM_TO_N)).toEqual(["print", "variables", "input", "type-conversion", "arithmetic", "for-range", "accumulator"]);
  });

  it("finds conditionals, while, nested loops, lists, strings, functions and dicts", () => {
    const code = [
      "def count(words):",
      "    seen = {}",
      "    for w in words:",
      "        seen[w] = seen.get(w, 0) + 1",
      "    return seen",
      "names = input().split()",
      "rows = []",
      "for i in range(3):",
      "",
      "    for j in range(i):",
      "        rows.append(j)",
      "k = 0",
      "while k < 3:",
      "    k = k + 1",
      "if k == 3 and len(rows) > 0:",
      "    print(f'{k}')",
    ].join("\n");
    const found = detectConcepts("python-3", code);
    for (const id of ["functions", "dicts", "strings", "lists", "nested-loops", "while-loop", "conditionals", "comparison-logic", "accumulator"]) {
      expect(found).toContain(id);
    }
  });

  it("ignores comments and does not call sequential loops nested", () => {
    const code = "# while True: print(x)\nfor i in range(3):\n    pass\nfor j in range(2):\n    pass\n";
    const found = detectConcepts("python-3", code);
    expect(found).not.toContain("while-loop");
    expect(found).not.toContain("print");
    expect(found).not.toContain("nested-loops");
    expect(found).toContain("for-range");
  });

  it("checks a long loop body for nested loops quickly", () => {
    // A long single loop once made the nested-loops pattern backtrack for seconds (it froze the problem form).
    const body = Array.from({ length: 40 }, (_, i) => `    if x == ${i}:\n        total += ${i}\n`).join("");
    const single = `for x in nums:\n${body}print(total)\n`;
    const started = Date.now();
    for (const languageId of ["python-3", "c-gcc", "cpp-gpp", "java", "csharp"]) {
      expect(detectConcepts(languageId, single)).not.toContain("nested-loops");
    }
    expect(Date.now() - started).toBeLessThan(1000);
    expect(detectConcepts("python-3", `for x in nums:\n${body}    for y in nums:\n        pass\n`)).toContain("nested-loops");
  });

  it("orders ids by catalog and drops unknown ones", () => {
    expect(orderConceptIds("python-3", ["accumulator", "nope", "print", "print"])).toEqual(["print", "accumulator"]);
  });

  it("computes prerequisite depths", () => {
    const depths = conceptDepths(getConceptCatalog("python-3"));
    expect(depths.get("print")).toBe(0);
    expect(depths.get("variables")).toBe(1);
    expect(depths.get("accumulator")).toBeGreaterThan(depths.get("for-range") ?? 99);
    const cyclic = conceptDepths([
      { id: "a", name: "a", description: "", prerequisites: ["b"], patterns: [] },
      { id: "b", name: "b", description: "", prerequisites: ["a"], patterns: [] },
    ]);
    expect(cyclic.size).toBe(2);
  });
});

describe("C, C++, Java and C# catalogs", () => {
  const SUM = ["print", "variables", "input", "arithmetic", "comparison-logic", "for-loop", "accumulator"];

  it("tags sum-to-n in each language", () => {
    expect(detectConcepts("c-gcc", "#include <stdio.h>\n\nint main(void) {\n    int n;\n    scanf(\"%d\", &n);\n    int total = 0;\n    for (int i = 1; i <= n; i++) {\n        total += i;\n    }\n    printf(\"%d\\n\", total);\n    return 0;\n}\n")).toEqual(SUM);
    expect(detectConcepts("cpp-gpp", "#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    long long total = 0;\n    for (int i = 1; i <= n; i++) total += i;\n    cout << total << endl;\n    return 0;\n}\n")).toEqual(SUM);
    expect(detectConcepts("java", "import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int total = 0;\n        for (int i = 1; i <= n; i++) {\n            total += i;\n        }\n        System.out.println(total);\n    }\n}\n")).toEqual(SUM);
    // int.Parse(Console.ReadLine()) converts the input, like Python's int(input()).
    expect(detectConcepts("csharp", "using System;\n\nclass Program\n{\n    static void Main(string[] args)\n    {\n        int n = int.Parse(Console.ReadLine());\n        int total = 0;\n        for (int i = 1; i <= n; i++)\n        {\n            total += i;\n        }\n        Console.WriteLine(total);\n    }\n}\n")).toEqual(["print", "variables", "input", "type-conversion", "arithmetic", "comparison-logic", "for-loop", "accumulator"]);
  });

  it("finds C functions, pointers, structs, strings and nested loops, ignoring comments and string contents", () => {
    const found = detectConcepts("c-gcc", "#include <stdio.h>\n#include <string.h>\n/* while (x) { for(;;) } */\nstruct Point { int x; int y; };\n\nint is_even(int x) {\n    return x % 2 == 0;   // for (i\n}\n\nvoid swap(int *a, int *b) {\n    int t = *a;\n    *a = *b;\n    *b = t;\n}\n\nint main() {\n    int a[10];\n    char s[100];\n    double avg = 0;\n    scanf(\"%s\", s);\n    printf(\"len %d %% done\\n\", (int) strlen(s));\n    for (int i = 0; i < 3; i++) {\n        for (int j = 0; j < i; j++) {\n            a[j] = i * j;\n        }\n    }\n    int k = 0;\n    while (k < 3) {\n        k++;\n    }\n    if (k > 2 && !is_even(k)) printf(\"odd\");\n    return 0;\n}\n");
    for (const id of ["functions", "pointers", "structs", "strings", "arrays", "nested-loops", "while-loop", "conditionals", "type-conversion"]) expect(found).toContain(id);
    // `printf("%d")`, `#include <stdio.h>` and a commented-out loop are not code.
    const plain = detectConcepts("c-gcc", '#include <stdio.h>\n/* while (1) { } */\nint main(void) {\n    printf("a %% b < c");\n    return 0;\n}\n');
    expect(plain).toEqual(["print"]);
  });

  it("finds functions written with their body on the same line, but not calls, prototypes or main", () => {
    const swap = '#include <stdio.h>\nvoid swap(int *a, int *b) { int t = *a; *a = *b; *b = t; }\nint main(void) { int x, y; scanf("%d %d", &x, &y); swap(&x, &y); printf("%d %d\\n", x, y); return 0; }\n';
    expect(detectConcepts("c-gcc", swap)).toContain("functions");
    expect(detectConcepts("c-gcc", "int square(int x) { return x * x; }\n")).toContain("functions");
    expect(detectConcepts("c-gcc", "char *name(void){ return 0; }\n")).toContain("functions");
    // Only main, a prototype and calls: no function of the student's own.
    expect(detectConcepts("c-gcc", "#include <stdio.h>\nint add(int a, int b);\nint main(void) { int s = add(1, 2); printf(\"%d\", s); return 0; }\n")).not.toContain("functions");
    expect(detectConcepts("cpp-gpp", "int twice(int x) { return 2 * x; }\nint main() { return twice(1); }\n")).toContain("functions");
    expect(detectConcepts("cpp-gpp", "int main() { int n; std::cin >> n; return 0; }\n")).not.toContain("functions");
    expect(detectConcepts("java", "public class Main {\n    static int twice(int x) { return 2 * x; }\n    public static void main(String[] args) { System.out.println(twice(2)); }\n}\n")).toContain("functions");
    expect(detectConcepts("java", "public class Main {\n    public static void main(String[] args) { System.out.println(2); }\n}\n")).not.toContain("functions");
    expect(detectConcepts("csharp", "class P {\n    static int Twice(int x) { return 2 * x; }\n    static void Main() { System.Console.WriteLine(Twice(2)); }\n}\n")).toContain("functions");
    expect(detectConcepts("csharp", "class P {\n    static void Main() { System.Console.WriteLine(2); }\n}\n")).not.toContain("functions");
  });

  it("finds C++ vectors, maps, strings, functions and conversions", () => {
    const found = detectConcepts("cpp-gpp", "#include <bits/stdc++.h>\nusing namespace std;\n\nint square(int x) { return x * x; }\n\nvoid addOne(vector<int>& v) {\n    for (auto& x : v) x++;\n}\n\nint main() {\n    string s;\n    getline(cin, s);\n    vector<int> v;\n    map<string, int> cnt;\n    int n = stoi(s);\n    for (int i = 0; i < n; i++) {\n        v.push_back(square(i));\n    }\n    int k = 0;\n    while (k<n) k++;\n    cout << v.size() << \"\\n\";\n}\n");
    for (const id of ["arrays", "maps", "strings", "functions", "type-conversion", "while-loop", "accumulator"]) expect(found).toContain(id);
    expect(found).not.toContain("nested-loops");
    // vector<int> and cout << are not comparisons.
    expect(detectConcepts("cpp-gpp", "int main() {\n    vector<int> v;\n    cout << v.size();\n}\n")).not.toContain("comparison-logic");
  });

  it("finds Java methods, arrays, strings and collections, but not main or sequential loops", () => {
    const found = detectConcepts("java", "import java.util.*;\n\npublic class Main {\n    static int sum(int[] xs) {\n        int s = 0;\n        for (int x : xs) s += x;\n        return s;\n    }\n\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        String line = in.nextLine();\n        String[] tokens = line.trim().split(\" \");\n        int[] nums = new int[tokens.length];\n        for (int i = 0; i < tokens.length; i++) {\n            nums[i] = Integer.parseInt(tokens[i]);\n        }\n        Map<String, Integer> m = new HashMap<>();\n        double avg = (double) sum(nums) / nums.length;\n        if (avg >= 3 || line.equals(\"x\")) System.out.printf(\"%.2f%n\", avg);\n    }\n}\n");
    for (const id of ["functions", "arrays", "strings", "collections", "type-conversion", "conditionals"]) expect(found).toContain(id);
    const sequential = detectConcepts("java", "public class Main {\n    public static void main(String[] args) {\n        // while (true) System.out.println(\"x\");\n        for (int i = 0; i < 3; i++) {\n            System.out.print(\"a % b\");\n        }\n        for (int j = 0; j < 2; j++) {\n            System.out.print(\"c\");\n        }\n    }\n}\n");
    expect(sequential).not.toContain("functions");
    expect(sequential).not.toContain("nested-loops");
    expect(sequential).not.toContain("while-loop");
    expect(sequential).not.toContain("arithmetic");
    expect(sequential).not.toContain("arrays");
  });

  it("finds C# methods, foreach, nested loops with braces on their own line, strings and collections", () => {
    const found = detectConcepts("csharp", "using System;\nusing System.Collections.Generic;\n\nclass Program\n{\n    static int Count(List<string> words, string target)\n    {\n        int c = 0;\n        foreach (var w in words)\n        {\n            if (w == target) c++;\n        }\n        return c;\n    }\n\n    static void Main(string[] args)\n    {\n        string[] parts = Console.ReadLine().Split(' ');\n        var seen = new Dictionary<string, int>();\n        for (int i = 0; i < parts.Length; i++)\n        {\n            for (int j = 0; j < i; j++)\n            {\n                Console.Write($\"{i}{j}\");\n            }\n        }\n    }\n}\n");
    for (const id of ["functions", "for-loop", "nested-loops", "strings", "collections", "arrays", "conditionals", "accumulator"]) expect(found).toContain(id);
    expect(detectConcepts("csharp", "using System;\n\nclass Program\n{\n    static void Main(string[] args)\n    {\n        int n = int.Parse(Console.ReadLine());\n        int total = 0;\n        for (int i = 1; i <= n; i++)\n        {\n            total += i;\n        }\n        Console.WriteLine(total);\n    }\n}\n")).not.toContain("functions");
  });

  it("keeps Python comment handling for Python", () => {
    expect(detectConcepts("python-3", "x = 1  # for i in range(3)\n")).not.toContain("for-range");
  });
});
