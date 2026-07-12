import { describe, expect, it } from "vitest";
import { normalizeAssignmentInput } from "./assignment";

describe("normalizeAssignmentInput", () => {
  it("accepts a real YouTube assignment and produces a voice-agent brief", () => {
    const result = normalizeAssignmentInput({
      teammateSlug: "ananya",
      sourceType: "youtube",
      sourceUrl: "https://youtu.be/cSOpT-vCXck",
      title: "Claude Code masterclass",
      expectedCompleteBy: "2026-07-13T18:00:00.000Z",
      confidenceGoal: "Ready for independent delivery",
      rubricMarkdown: "Ask for an applied example and one deployment risk.",
      sourceTranscript: "The material explains planning, tools, verification, and dynamic agent workflows.",
    });

    expect(result.videoUrl).toBe("https://youtu.be/cSOpT-vCXck");
    expect(result.voiceBrief).toContain("Claude Code masterclass");
    expect(result.voiceBrief).toContain("applied example");
  });

  it("rejects an assignment with no material to ground the conversation", () => {
    expect(() => normalizeAssignmentInput({
      teammateSlug: "ananya",
      sourceType: "markdown",
      sourceUrl: "",
      title: "",
      expectedCompleteBy: "2026-07-13T18:00:00.000Z",
      confidenceGoal: "Can support with human review",
      rubricMarkdown: "",
      sourceTranscript: "",
    })).toThrow("Learning material is required");
  });
});
