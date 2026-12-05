import c from "@/config/concepts/c-gcc.json";
import cpp from "@/config/concepts/cpp-gpp.json";
import csharp from "@/config/concepts/csharp.json";
import java from "@/config/concepts/java.json";
import python from "@/config/concepts/python-3.json";

/** One knowledge point (知識點) in a language's built-in catalog (config/concepts/<language>.json). */
export interface Concept {
  id: string;
  name: string;
  /** What a student who has this concept can do; shown to teachers, students and the assistant. */
  description: string;
  /** Concepts to learn first; used to lay out the learning map. */
  prerequisites: string[];
  /** Regular expressions (multiline) that find the concept in a reference solution. Empty: tag it by hand. */
  patterns: string[];
  /** Checks a pattern cannot express. "self-call": a function that calls itself (recursion). */
  detectors?: ConceptDetector[];
  /** The unit (單元) the concept belongs to; maps and filters group concepts by unit. */
  unit: UnitId;
}

export type ConceptDetector = "self-call";

/** Units shared by every language, in teaching order. A language lists only the units it has concepts in. */
export const UNITS = [
  { id: "basics", name: "基礎" },
  { id: "control", name: "流程控制" },
  { id: "data", name: "資料結構" },
  { id: "functions", name: "函式與演算法" },
  { id: "errors-files", name: "除錯、例外與檔案" },
  { id: "oop", name: "物件導向" },
] as const;

export type UnitId = (typeof UNITS)[number]["id"];

export interface ConceptUnit {
  id: UnitId;
  name: string;
  concepts: Concept[];
}

/** How comments and literals are written, so tagging can ignore them. Default: python. */
type Syntax = "python" | "c-family";

interface CatalogFile {
  languageId: string;
  syntax?: Syntax;
  concepts: Concept[];
}

const files: CatalogFile[] = [python as CatalogFile, c as CatalogFile, cpp as CatalogFile, java as CatalogFile, csharp as CatalogFile];
const catalogs = new Map(files.map((file) => [file.languageId, file]));

/** The language's concepts in catalog order (roughly the order a course teaches them). Unknown language: none. */
export function getConceptCatalog(languageId: string): Concept[] {
  return catalogs.get(languageId)?.concepts ?? [];
}

export function conceptMap(languageId: string): Map<string, Concept> {
  return new Map(getConceptCatalog(languageId).map((concept) => [concept.id, concept]));
}

/** Keeps known ids in catalog order, without duplicates. */
export function orderConceptIds(languageId: string, ids: Iterable<string>): string[] {
  const wanted = new Set(ids);
  return getConceptCatalog(languageId)
    .map((concept) => concept.id)
    .filter((id) => wanted.has(id));
}

/** The language's units in teaching order, each with its concepts in catalog order. Units without concepts are left out. */
export function getConceptUnits(languageId: string): ConceptUnit[] {
  return groupByUnit(getConceptCatalog(languageId));
}

/** Groups concepts by unit, in unit order; keeps the given order within a unit. */
export function groupByUnit(concepts: Concept[]): ConceptUnit[] {
  return UNITS.map((unit) => ({ id: unit.id, name: unit.name, concepts: concepts.filter((concept) => concept.unit === unit.id) })).filter(
    (unit) => unit.concepts.length > 0,
  );
}

export function unitName(id: string): string | undefined {
  return UNITS.find((unit) => unit.id === id)?.name;
}

/** Known knowledge points with their names, in catalog order. */
export function conceptNames(languageId: string, ids: string[]): { id: string; name: string }[] {
  const catalog = conceptMap(languageId);
  return orderConceptIds(languageId, ids).map((id) => ({ id, name: catalog.get(id)?.name ?? id }));
}

function stripPythonComments(code: string): string {
  // Good enough for tagging: drops `# ...` outside of the simplest string literals.
  return code
    .split("\n")
    .map((line) => line.replace(/(^|[^"'#])#.*$/, "$1"))
    .join("\n");
}

/**
 * C, C++, Java and C#: drops comments and preprocessor lines and empties string and char literals,
 * so `printf("a % b")` or `// for (...)` is not read as code. Line breaks are kept for the multiline patterns.
 */
function stripCFamily(code: string): string {
  return code
    .replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (token) => {
      if (token.startsWith('"')) return '""';
      if (token.startsWith("'")) return "''";
      if (token.startsWith("/*")) return token.replace(/[^\n]/g, "");
      return "";
    })
    .replace(/^[ \t]*#.*$/gm, "");
}

function stripComments(languageId: string, code: string): string {
  const normalized = code.replace(/\r\n?/g, "\n");
  return catalogs.get(languageId)?.syntax === "c-family" ? stripCFamily(normalized) : stripPythonComments(normalized);
}

/** The catalog concepts a program uses, found by the catalog's patterns. Used to tag problems by their reference solution. */
export function detectConcepts(languageId: string, code: string): string[] {
  const source = `${stripComments(languageId, code)}\n`;
  const syntax = catalogs.get(languageId)?.syntax ?? "python";
  return getConceptCatalog(languageId)
    .filter(
      (concept) =>
        concept.patterns.some((pattern) => new RegExp(pattern, "m").test(source)) ||
        (concept.detectors ?? []).some((detector) => detector === "self-call" && hasSelfCall(source, syntax)),
    )
    .map((concept) => concept.id);
}

const NOT_FUNCTIONS = new Set(["if", "for", "while", "switch", "catch", "return", "sizeof", "else", "do", "using", "lock", "foreach"]);

/** Whether some function calls itself inside its own body (comments and literals already removed). */
export function hasSelfCall(source: string, syntax: Syntax): boolean {
  return syntax === "c-family" ? cFamilySelfCall(source) : pythonSelfCall(source);
}

function pythonSelfCall(source: string): boolean {
  const lines = source.split("\n");
  for (let i = 0; i < lines.length; i += 1) {
    const match = /^([ \t]*)def[ \t]+(\w+)[ \t]*\(/.exec(lines[i]);
    if (!match) continue;
    const [, indent, name] = match;
    const call = new RegExp(`(?<![\\w.])${name}[ \\t]*\\(`);
    for (let j = i + 1; j < lines.length; j += 1) {
      const line = lines[j];
      if (line.trim() === "") continue;
      const lineIndent = /^[ \t]*/.exec(line)?.[0] ?? "";
      if (lineIndent.length <= indent.length) break;
      if (call.test(line)) return true;
    }
  }
  return false;
}

function cFamilySelfCall(source: string): boolean {
  // A definition: a name, a parameter list and an opening brace (not a call ending in `;`).
  const definition = /\b([A-Za-z_]\w*)[ \t]*\([^;{}()]*(?:\([^;{}()]*\)[^;{}()]*)*\)[ \t\w]*\{/g;
  for (const match of source.matchAll(definition)) {
    const name = match[1];
    if (NOT_FUNCTIONS.has(name)) continue;
    let depth = 0;
    let end = source.length;
    for (let i = (match.index ?? 0) + match[0].length - 1; i < source.length; i += 1) {
      if (source[i] === "{") depth += 1;
      else if (source[i] === "}") {
        depth -= 1;
        if (depth === 0) {
          end = i;
          break;
        }
      }
    }
    const body = source.slice((match.index ?? 0) + match[0].length, end);
    if (new RegExp(`(?<![\\w.])${name}[ \\t]*\\(`).test(body)) return true;
  }
  return false;
}

/**
 * Depth of each concept in the prerequisite graph (0 = no prerequisites), so the map can draw
 * concepts in columns from basic to advanced. Cycles and unknown prerequisites are ignored.
 */
export function conceptDepths(concepts: Concept[]): Map<string, number> {
  const byId = new Map(concepts.map((concept) => [concept.id, concept]));
  const depths = new Map<string, number>();
  const visiting = new Set<string>();
  const depthOf = (id: string): number => {
    const known = depths.get(id);
    if (known !== undefined) return known;
    if (visiting.has(id)) return 0;
    visiting.add(id);
    const prerequisites = byId.get(id)?.prerequisites.filter((item) => byId.has(item)) ?? [];
    const depth = prerequisites.length === 0 ? 0 : 1 + Math.max(...prerequisites.map(depthOf));
    visiting.delete(id);
    depths.set(id, depth);
    return depth;
  };
  for (const concept of concepts) depthOf(concept.id);
  return depths;
}
