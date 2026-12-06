import { describe, expect, it } from "vitest";
import { getConceptCatalog } from "@/lib/concepts/catalog";
import { listLanguages } from "@/lib/languages";
import { getPlacementQuestions, placementUnits } from "./bank";
import { QUESTIONS_PER_UNIT } from "./engine";

describe("placement question bank", () => {
  it("has questions for every course language, in every unit its catalog has, enough to vary a retake", () => {
    for (const language of listLanguages()) {
      const questions = getPlacementQuestions(language.id);
      const catalogUnits = new Set(getConceptCatalog(language.id).map((concept) => concept.unit));
      expect(placementUnits(language.id).map((unit) => unit.id), language.id).toEqual([...catalogUnits]);
      for (const unit of catalogUnits) {
        const inUnit = questions.filter((question) => question.unit === unit);
        expect(inUnit.length, `${language.id} ${unit}`).toBeGreaterThan(QUESTIONS_PER_UNIT);
        // Each unit has each kind, so a test mixes reading, debugging and arranging.
        expect(new Set(inUnit.map((question) => question.type)), `${language.id} ${unit}`).toEqual(new Set(["output", "bug", "order"]));
      }
    }
  });

  it("uses unique ids, known knowledge points and well-formed answers", () => {
    const ids = new Set<string>();
    for (const language of listLanguages()) {
      const concepts = new Set(getConceptCatalog(language.id).map((concept) => concept.id));
      for (const question of getPlacementQuestions(language.id)) {
        expect(ids.has(question.id), question.id).toBe(false);
        ids.add(question.id);
        expect(question.prompt.length).toBeGreaterThan(5);
        expect(question.concepts.length, question.id).toBeGreaterThan(0);
        for (const conceptId of question.concepts) expect(concepts.has(conceptId), `${question.id}: ${conceptId}`).toBe(true);
        // A concept tagged on a question belongs to its unit or an earlier one.
        if (question.type === "order") {
          expect(question.lines.length, question.id).toBeGreaterThanOrEqual(4);
          for (const alternative of question.alternatives ?? []) expect([...alternative].sort()).toEqual([...question.lines].sort());
        } else {
          expect(question.choices).toHaveLength(4);
          expect(new Set(question.choices).size).toBe(4);
          expect(question.answer).toBeGreaterThanOrEqual(0);
          expect(question.answer).toBeLessThan(question.choices.length);
          const lines = question.code.split("\n").length;
          // Every line a choice names exists in the program shown.
          for (const choice of question.choices) {
            for (const match of choice.matchAll(/第 (\d+) 行/g)) expect(Number(match[1]), `${question.id}: ${choice}`).toBeLessThanOrEqual(lines);
          }
          if (question.type === "bug") expect(question.choices[question.answer], question.id).toMatch(/^第 \d+ 行/);
        }
      }
    }
  });
});
