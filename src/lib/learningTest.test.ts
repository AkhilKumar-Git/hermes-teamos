import { describe, expect, it } from "vitest";
import { fallbackLearningQuestion } from "./learningTest";

describe("fallbackLearningQuestion", () => {
  it("frames questions from the assigned title and founder rubric", () => {
    const question = fallbackLearningQuestion(1, "Agent workflows", "Probe permissions and verification");
    expect(question).toContain("Agent workflows");
    expect(question).toContain("permissions");
  });
});
