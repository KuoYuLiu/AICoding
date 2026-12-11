/**
 * Self-study teaching (自學模式教學): when the student does not know a knowledge point, the assistant
 * teaches it (plain explanation, an unrelated example, a check question) and says which knowledge
 * point it taught in its `teach` field. The server counts the lessons per knowledge point so the
 * assistant knows when to try another way and when to ask for a review problem, and attaches the
 * point's reference material when the assistant did not pick one.
 */
import { conceptMap, type Concept } from "@/lib/concepts/catalog";

/** Lessons on one knowledge point before the assistant may ask for a review problem. */
export const LESSONS_BEFORE_REVIEW = 2;

/** The model's `teach` field as a knowledge point id of the language's catalog, or null. */
export function cleanTaughtConcept(languageId: string, raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const id = raw.trim();
  return id && conceptMap(languageId).has(id) ? id : null;
}

/** Lessons per knowledge point, in the order they were first taught. */
export function countLessons(taught: (string | null)[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const id of taught) if (id) counts.set(id, (counts.get(id) ?? 0) + 1);
  return counts;
}

/**
 * Knowledge points worth teaching for this problem: its own, then their direct prerequisites
 * (a student stuck on 累加 may first need 變數), each once, in catalog order.
 */
export function relatedConceptIds(languageId: string, problemConcepts: string[]): string[] {
  const catalog = conceptMap(languageId);
  const wanted = new Set<string>();
  for (const id of problemConcepts) {
    const concept = catalog.get(id);
    if (!concept) continue;
    wanted.add(id);
    for (const prerequisite of concept.prerequisites) if (catalog.has(prerequisite)) wanted.add(prerequisite);
  }
  return [...catalog.keys()].filter((id) => wanted.has(id));
}

/** The status message's part on what was taught in this conversation. */
export function formatTeachingStatus(languageId: string, counts: Map<string, number>): string {
  if (counts.size === 0) return "這段對話已講解過的觀念：（還沒有）";
  const names = conceptMap(languageId);
  const name = (id: string) => (names.get(id) as Concept | undefined)?.name ?? id;
  const lines = [...counts].map(([id, count]) => {
    const next =
      count >= LESSONS_BEFORE_REVIEW
        ? "已講解兩次，學生仍不會就照第 3 條出複習題"
        : "學生仍不會就換一種講法（不同比喻或更小的例子）再教一次";
    return `- ${id}（${name(id)}）：講解 ${count} 次；${next}`;
  });
  return `這段對話已講解過的觀念：\n${lines.join("\n")}`;
}

/**
 * The reference shown under the reply. The assistant's own choice wins; when it taught a knowledge
 * point without choosing one, that point's material is attached if the student can open it and has
 * not been given it yet.
 */
export function referenceForReply(input: { chosen: string | null; taught: string | null; available: string[]; given: Set<string | null> }): string | null {
  if (input.chosen) return input.chosen;
  if (input.taught && input.available.includes(input.taught) && !input.given.has(input.taught)) return input.taught;
  return null;
}
