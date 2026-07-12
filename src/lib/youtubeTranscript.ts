type TranscriptSegment = { text?: unknown };
type ScrapeCreatorsTranscriptResponse = {
  transcript?: TranscriptSegment[] | null;
  transcript_only_text?: unknown;
};

type Fetcher = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

export async function fetchYoutubeTranscript(videoUrl: string, apiKey: string, fetcher: Fetcher = fetch) {
  if (!apiKey) throw new Error("SCRAPECREATORS_API_KEY is required to fetch YouTube transcripts.");
  const endpoint = new URL("https://api.scrapecreators.com/v1/youtube/video/transcript");
  endpoint.searchParams.set("url", videoUrl);
  endpoint.searchParams.set("language", "en");

  const response = await fetcher(endpoint, {
    headers: { "x-api-key": apiKey },
    cache: "no-store",
    signal: AbortSignal.timeout(30_000),
  });
  const payload = await response.json().catch(() => ({})) as ScrapeCreatorsTranscriptResponse & { message?: unknown; error?: unknown };
  if (!response.ok) {
    const providerMessage = typeof payload.message === "string" ? payload.message : typeof payload.error === "string" ? payload.error : `HTTP ${response.status}`;
    throw new Error(`YouTube transcript fetch failed: ${providerMessage}`);
  }

  const transcriptOnlyText = typeof payload.transcript_only_text === "string" ? payload.transcript_only_text.trim() : "";
  const segmentText = Array.isArray(payload.transcript) ? payload.transcript.map((segment) => typeof segment.text === "string" ? segment.text.trim() : "").filter(Boolean).join(" ") : "";
  const transcript = transcriptOnlyText || segmentText;
  if (!transcript) throw new Error("No transcript is available for this YouTube video.");
  return transcript;
}
