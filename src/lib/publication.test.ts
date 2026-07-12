import { describe, expect, it } from "vitest";
import { buildLinkupFetchRequest, canonicalLinkedInUrl, publicationMatchesRewrite } from "./publication";

describe("publicationMatchesRewrite", () => {
  it("accepts a fetched article that preserves the rewrite's core language", () => {
    expect(publicationMatchesRewrite("Teams do not have an AI tooling problem. They have a proof problem. Readiness requires demonstrated work.", "Most teams do not have an AI tooling problem. They have a proof problem, solved through demonstrated readiness and real work.")).toBe(true);
  });

  it("rejects unrelated fetched content", () => {
    expect(publicationMatchesRewrite("A post about readiness and proof loops for AI teams.", "Quarterly revenue increased due to lower logistics costs.")).toBe(false);
  });

  it("canonicalizes supported LinkedIn post URLs and rejects impersonating hosts", () => {
    expect(canonicalLinkedInUrl("https://www.linkedin.com/posts/akhil_demo-activity-123?utm_source=share")).toBe("https://www.linkedin.com/posts/akhil_demo-activity-123");
    expect(canonicalLinkedInUrl("https://linkedin.com/feed/update/urn:li:activity:123/")).toBe("https://www.linkedin.com/feed/update/urn:li:activity:123");
    expect(canonicalLinkedInUrl("https://linkedin.com.evil.test/posts/fake")).toBeNull();
  });

  it("uses Linkup's POST /fetch contract for exact-URL verification", () => {
    const request = buildLinkupFetchRequest("https://www.linkedin.com/posts/demo", "secret");
    expect(request.url).toBe("https://api.linkup.so/v1/fetch");
    expect(request.init.method).toBe("POST");
    expect(JSON.parse(String(request.init.body))).toMatchObject({ url: "https://www.linkedin.com/posts/demo", renderJs: true });
  });
});
