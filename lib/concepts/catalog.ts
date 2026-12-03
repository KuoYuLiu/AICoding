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
  return getConceptCatalog(languageId)
    .filter((concept) => concept.patterns.some((pattern) => new RegExp(pattern, "m").test(source)))
    .map((concept) => concept.id);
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
