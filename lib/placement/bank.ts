import c from "@/config/placement/c-gcc.json";
import cpp from "@/config/placement/cpp-gpp.json";
import csharp from "@/config/placement/csharp.json";
import java from "@/config/placement/java.json";
import python from "@/config/placement/python-3.json";
import { UNITS, type UnitId } from "@/lib/concepts/catalog";

/**
 * Placement test questions (起點檢測): no code to write, only reading. Built and verified by running every
 * program (outputs, arranged programs) with the generator in the project's tools/placement-gen.
 */
interface QuestionBase {
  id: string;
  unit: UnitId;
  /** Knowledge points the question checks (config/concepts ids); their starting mastery comes from it. */
  concepts: string[];
  prompt: string;
}

/** Read a program and pick its output. `answer` indexes `choices`; choices are shuffled when shown. */
export interface OutputQuestion extends QuestionBase {
  type: "output";
  code: string;
  choices: string[];
  answer: number;
}

/** Find the bug: pick the line and reason. */
export interface BugQuestion extends QuestionBase {
  type: "bug";
  code: string;
  choices: string[];
  answer: number;
}

/** Arrange shuffled lines (Parsons problem). `lines` is the right order; `alternatives` are other right orders. */
export interface OrderQuestion extends QuestionBase {
  type: "order";
  before?: string;
  lines: string[];
  after?: string;
  alternatives?: string[][];
}

export type PlacementQuestion = OutputQuestion | BugQuestion | OrderQuestion;

interface BankFile {
  languageId: string;
  questions: PlacementQuestion[];
}

const files = [python, c, cpp, java, csharp] as unknown as BankFile[];
const banks = new Map(files.map((file) => [file.languageId, file.questions]));

export function getPlacementQuestions(languageId: string): PlacementQuestion[] {
  return banks.get(languageId) ?? [];
}

export function hasPlacementTest(languageId: string): boolean {
  return getPlacementQuestions(languageId).length > 0;
}

export function findQuestion(languageId: string, id: string): PlacementQuestion | undefined {
  return getPlacementQuestions(languageId).find((question) => question.id === id);
}

/** Units in teaching order that have questions in this language. */
export function placementUnits(languageId: string): { id: UnitId; name: string }[] {
  const questions = getPlacementQuestions(languageId);
  return UNITS.filter((unit) => questions.some((question) => question.unit === unit.id)).map((unit) => ({ id: unit.id, name: unit.name }));
}
