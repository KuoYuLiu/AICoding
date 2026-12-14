import { describe, expect, it } from "vitest";
import { assistantEffort, assistantModelFor, assistantModelId, defaultAssistantChoice, gradesInBatches, graderModelId, isAssistantModelChoice, priceOf, supportsServerFallback } from "./models";

describe("models", () => {
  it("uses Haiku 5.5 for the assistant and Opus 5.5 for the grader by default", () => {
    expect(assistantModelId({})).toBe("claude-haiku-5-5");
    expect(graderModelId({})).toBe("claude-opus-5-5");
  });

  it("lets each role be set on its own", () => {
    const env = { ANTHROPIC_ASSISTANT_MODEL: "claude-haiku-5-5", ANTHROPIC_GRADER_MODEL: "claude-sonnet-5-5" };
    expect(assistantModelId(env)).toBe("claude-haiku-5-5");
    expect(graderModelId(env)).toBe("claude-sonnet-5-5");
  });

  it("grades in batches unless turned off or using fake replies", () => {
    expect(gradesInBatches({})).toBe(true);
    expect(gradesInBatches({ AI_GRADER_BATCH: "off" })).toBe(false);
    expect(gradesInBatches({ AI_PROVIDER: "fake" })).toBe(false);
  });

  it("halves prices for batches", () => {
    expect(priceOf("claude-opus-5-5")).toEqual({ input: 4, output: 20 });
    expect(priceOf("claude-opus-5-5", true)).toEqual({ input: 2, output: 10 });
    expect(priceOf("claude-sonnet-5-5")).toEqual({ input: 2, output: 10 });
  });

  it("gives Haiku medium effort and no server-side fallback", () => {
    expect(assistantEffort("claude-haiku-5-5")).toBe("medium");
    expect(assistantEffort("claude-sonnet-5-5")).toBe("low");
    expect(supportsServerFallback("claude-haiku-5-5")).toBe(false);
    expect(supportsServerFallback("claude-sonnet-5-5")).toBe(true);
  });

  it("uses the assignment's pick, or the platform default when none", () => {
    expect(assistantModelFor("sonnet", {})).toBe("claude-sonnet-5-5");
    expect(assistantModelFor("haiku", { ANTHROPIC_ASSISTANT_MODEL: "claude-sonnet-5-5" })).toBe("claude-haiku-5-5");
    expect(assistantModelFor(null, {})).toBe("claude-haiku-5-5");
    expect(assistantModelFor("gpt", { ANTHROPIC_ASSISTANT_MODEL: "claude-sonnet-5-5" })).toBe("claude-sonnet-5-5");
    expect(isAssistantModelChoice("toString")).toBe(false);
    expect(defaultAssistantChoice({})).toBe("haiku");
    expect(defaultAssistantChoice({ ANTHROPIC_ASSISTANT_MODEL: "claude-opus-5-5" })).toBeNull();
  });
});
