import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const founderPageSource = readFileSync(new URL("../app/founder/page.tsx", import.meta.url), "utf8");

describe("founder dashboard data source", () => {
  it("renders the teammate menu from the live Convex player-card query", () => {
    expect(founderPageSource).toContain("api.operations.listPlayerCards");
    expect(founderPageSource).toContain("convexClient()");
    expect(founderPageSource).not.toContain("teammatesSeed");
  });
});
