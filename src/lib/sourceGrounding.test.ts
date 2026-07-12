import { describe, expect, it } from "vitest";
import { extractYouTubeVideoId, resolveShowcaseSource } from "./sourceGrounding";

describe("YouTube source grounding", () => {
  it("extracts only the actual YouTube video ID", () => {
    expect(extractYouTubeVideoId("https://youtu.be/cSOpT-vCXck?si=demo")).toBe("cSOpT-vCXck");
    expect(extractYouTubeVideoId("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(extractYouTubeVideoId("https://example.com/cSOpT-vCXck")).toBeNull();
  });

  it("makes the source identity authoritative over a misleading custom title", () => {
    expect(resolveShowcaseSource("https://youtu.be/cSOpT-vCXck", "Codex 101 in 30 Minutes")).toMatchObject({
      videoId: "cSOpT-vCXck",
      title: "Claude Code Can Build Anything For You Now - Here's How (FREE)",
    });
  });
});
