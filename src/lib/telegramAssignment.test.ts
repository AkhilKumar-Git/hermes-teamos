import { describe, expect, it } from "vitest";
import { buildTelegramAssignmentMessage } from "./telegramAssignment";

describe("buildTelegramAssignmentMessage", () => {
  it("formats a structured teammate learning path", () => {
    const message = buildTelegramAssignmentMessage({
      teammateName: "Ananya",
      title: "Claude Code masterclass",
      confidenceGoal: "Ready for independent delivery",
      expectedCompleteBy: "2026-07-13T12:30:00.000Z",
      portalUrl: "https://team.example/teammate/ananya",
    });

    expect(message).toContain("📚 New learning path for Ananya");
    expect(message).toContain("1. Learn the assigned material");
    expect(message).toContain("2. Complete the TeamOS voice check");
    expect(message).toContain("3. Review coaching notes and next steps");
    expect(message).toContain("https://team.example/teammate/ananya");
  });
});
