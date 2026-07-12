import { describe, expect, it, vi } from "vitest";
import { fetchYoutubeTranscript } from "./youtubeTranscript";

describe("fetchYoutubeTranscript", () => {
  it("fetches the requested YouTube URL from Scrape Creators in real time", async () => {
    const fetcher = vi.fn(async () => new Response(JSON.stringify({
      transcript: [{ text: "First point" }, { text: "Second point" }],
      transcript_only_text: "First point Second point",
    }), { status: 200, headers: { "content-type": "application/json" } }));

    const transcript = await fetchYoutubeTranscript("https://youtu.be/abc123", "test-key", fetcher);

    expect(transcript).toBe("First point Second point");
    expect(fetcher).toHaveBeenCalledOnce();
    const calls = fetcher.mock.calls as unknown as [RequestInfo | URL, RequestInit?][];
    const [requestUrl, init] = calls[0];
    expect(String(requestUrl)).toContain("https://api.scrapecreators.com/v1/youtube/video/transcript?");
    expect(String(requestUrl)).toContain("url=https%3A%2F%2Fyoutu.be%2Fabc123");
    expect(init?.headers).toEqual({ "x-api-key": "test-key" });
    expect(init?.cache).toBe("no-store");
  });

  it("fails rather than creating an ungrounded assignment when no transcript exists", async () => {
    const fetcher = vi.fn(async () => new Response(JSON.stringify({ transcript: null }), { status: 200 }));
    await expect(fetchYoutubeTranscript("https://youtube.com/watch?v=missing", "test-key", fetcher)).rejects.toThrow("No transcript is available");
  });
});
