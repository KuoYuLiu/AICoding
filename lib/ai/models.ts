/**
 * Which Claude model each AI role uses, and list prices for the usage page.
 * The assistant answers students live and most often, so it uses the low-cost Haiku model (chosen for
 * cost, 2026-12-03); the grader reads a whole
 * attempt once and runs through the Message Batches API at half price (see grade-batch.ts).
 */
export function assistantModelId(env: Partial<NodeJS.ProcessEnv> = process.env): string {
  return env.ANTHROPIC_ASSISTANT_MODEL || "claude-haiku-5-5";
}

/** Assistant models a teacher can pick per assignment (Assignment.assistantModel). */
export const ASSISTANT_MODEL_CHOICES = {
  haiku: { id: "claude-haiku-5-5", name: "Claude Haiku 5.5" },
  sonnet: { id: "claude-sonnet-5-5", name: "Claude Sonnet 5.5" },
} as const;

export type AssistantModelChoice = keyof typeof ASSISTANT_MODEL_CHOICES;

export function isAssistantModelChoice(value: unknown): value is AssistantModelChoice {
  return typeof value === "string" && Object.hasOwn(ASSISTANT_MODEL_CHOICES, value);
}

/** The model for an assignment's assistant: the teacher's pick, or the platform default when none (or unknown). */
export function assistantModelFor(choice: string | null | undefined, env: Partial<NodeJS.ProcessEnv> = process.env): string {
  return isAssistantModelChoice(choice) ? ASSISTANT_MODEL_CHOICES[choice].id : assistantModelId(env);
}

/** Which choice the platform default is, for the form's preselected option (null: a model not in the list). */
export function defaultAssistantChoice(env: Partial<NodeJS.ProcessEnv> = process.env): AssistantModelChoice | null {
  const id = assistantModelId(env);
  return (Object.keys(ASSISTANT_MODEL_CHOICES) as AssistantModelChoice[]).find((key) => ASSISTANT_MODEL_CHOICES[key].id === id) ?? null;
}

/**
 * Rough cost of the assistant for one student on one problem, in US dollars, from the pilot's usage
 * (about 30 turns with prompt caching). Shown to teachers when they pick a model; the usage page has the real figures.
 */
export const ASSISTANT_COST_PER_ATTEMPT_USD: Record<AssistantModelChoice, number> = { haiku: 0.04, sonnet: 0.16 };

/**
 * Thinking effort for an assistant turn. Haiku keeps to the Socratic rules more reliably with some
 * thought (its default, medium); larger models do well at low effort.
 */
export function assistantEffort(model: string): "low" | "medium" {
  return model.startsWith("claude-haiku") ? "medium" : "low";
}

/** Haiku has no server-side fallback model, so its requests must not ask for one. */
export function supportsServerFallback(model: string): boolean {
  return !model.startsWith("claude-haiku");
}

export function graderModelId(env: Partial<NodeJS.ProcessEnv> = process.env): string {
  return env.ANTHROPIC_GRADER_MODEL || "claude-opus-5-5";
}

/** Translates problem statements (once per problem and language, then kept). */
export function translatorModelId(env: Partial<NodeJS.ProcessEnv> = process.env): string {
  return env.ANTHROPIC_TRANSLATOR_MODEL || "claude-sonnet-5-5";
}

/** AI grading after a student finishes goes through batches unless turned off or using fake replies. */
export function gradesInBatches(env: Partial<NodeJS.ProcessEnv> = process.env): boolean {
  return env.AI_PROVIDER !== "fake" && env.AI_GRADER_BATCH !== "off";
}

/** US dollars per million tokens (standard, not batch). Unknown models are priced as Opus. */
export const MODEL_PRICES: Record<string, { input: number; output: number; name: string }> = {
  "claude-opus-5-5": { input: 4, output: 20, name: "Claude Opus 5.5" },
  "claude-sonnet-5-5": { input: 2, output: 10, name: "Claude Sonnet 5.5" },
  "claude-haiku-5-5": { input: 0.1, output: 0.5, name: "Claude Haiku 5.5" },
};

export function priceOf(model: string, batch = false): { input: number; output: number } {
  const price = MODEL_PRICES[model] ?? MODEL_PRICES["claude-opus-5-5"];
  const factor = batch ? 0.5 : 1;
  return { input: price.input * factor, output: price.output * factor };
}
