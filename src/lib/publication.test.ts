import { describe, expect, it } from "vitest";
import { publicationMatchesRewrite } from "./publication";

describe("publicationMatchesRewrite", () => {
  it("accepts a fetched article that preserves the rewrite's core language", () => {
    expect(publicationMatchesRewrite("Teams do not have an AI tooling problem. They have a proof problem. Readiness requires demonstrated work.", "Most teams do not have an AI tooling problem. They have a proof problem, solved through demonstrated readiness and real work.")).toBe(true);
  });

  it("rejects unrelated fetched content", () => {
    expect(publicationMatchesRewrite("A post about readiness and proof loops for AI teams.", "Quarterly revenue increased due to lower logistics costs.")).toBe(false);
  });
});
