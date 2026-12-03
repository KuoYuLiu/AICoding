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

interface CatalogFile {
  languageId: string;
  concepts: Concept[];
}

const catalogs: Record<string, Concept[]> = {
  [python.languageId]: (python as CatalogFile).concepts,
};

/** The language's concepts in catalog order (roughly the order a course teaches them). Unknown language: none. */
export function getConceptCatalog(languageId: string): Concept[] {
  return catalogs[languageId] ?? [];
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

function stripComments(code: string): string {
  // Good enough for tagging: drops `# ...` outside of the simplest string literals.
  return code
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.replace(/(^|[^"'#])#.*$/, "$1"))
    .join("\n");
}

/** The catalog concepts a program uses, found by the catalog's patterns. Used to tag problems by their reference solution. */
export function detectConcepts(languageId: string, code: string): string[] {
  const source = `${stripComments(code)}\n`;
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
