import { detectConcepts } from "./catalog";

interface UntaggedProblem {
  id: string;
  slug: string;
  languageId: string;
  referenceSolution: string;
}

/** The slice of the Prisma client this needs, so tests can pass a fake. */
export interface RetagDb {
  problem: {
    findMany(args: { where: { concepts: { isEmpty: true } }; select: { id: true; slug: true; languageId: true; referenceSolution: true } }): Promise<UntaggedProblem[]>;
    update(args: { where: { id: string }; data: { concepts: string[] } }): Promise<unknown>;
  };
}

/**
 * Tags problems saved without knowledge points, e.g. bank problems written before their language had a
 * concept catalog. Problems that already have concepts are left alone. Returns what was tagged.
 */
export async function tagUntaggedProblems(db: RetagDb): Promise<{ slug: string; concepts: string[] }[]> {
  const untagged = await db.problem.findMany({
    where: { concepts: { isEmpty: true } },
    select: { id: true, slug: true, languageId: true, referenceSolution: true },
  });
  const tagged: { slug: string; concepts: string[] }[] = [];
  for (const problem of untagged) {
    const concepts = detectConcepts(problem.languageId, problem.referenceSolution);
    if (concepts.length === 0) continue;
    await db.problem.update({ where: { id: problem.id }, data: { concepts } });
    tagged.push({ slug: problem.slug, concepts });
  }
  return tagged;
}
