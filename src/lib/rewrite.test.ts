import { describe, expect, it } from "vitest";
import { normalizeRewriteScore } from "./rewrite";

describe("normalizeRewriteScore", () => {
  it("normalizes model scores from a ten-point scale to 100", () => {
    expect(normalizeRewriteScore(7)).toBe(70);
    expect(normalizeRewriteScore("8.6/10")).toBe(86);
  });

  it("preserves valid 100-point scores", () => {
    expect(normalizeRewriteScore(84)).toBe(84);
  });
});
