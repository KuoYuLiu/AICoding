import { describe, expect, it } from "vitest";
import { tagUntaggedProblems, type RetagDb } from "./retag";

describe("tagUntaggedProblems", () => {
  it("tags problems without concepts from their reference solution and skips ones it cannot tag", async () => {
    const updates: { id: string; concepts: string[] }[] = [];
    const db: RetagDb = {
      problem: {
        findMany: async () => [
          { id: "1", slug: "t-java", languageId: "java", referenceSolution: 'class Main { public static void main(String[] a) { System.out.println(""); } }' },
          { id: "2", slug: "t-empty", languageId: "c-gcc", referenceSolution: "" },
        ],
        update: async ({ where, data }) => {
          updates.push({ id: where.id, concepts: data.concepts });
          return {};
        },
      },
    };
    expect(await tagUntaggedProblems(db)).toEqual([{ slug: "t-java", concepts: ["print"] }]);
    expect(updates).toEqual([{ id: "1", concepts: ["print"] }]);
  });
});
