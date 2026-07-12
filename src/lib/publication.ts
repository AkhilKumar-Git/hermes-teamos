const linkedinPaths = ["/posts/", "/pulse/", "/feed/update/"];

const stop = new Set(["the", "and", "that", "this", "with", "from", "have", "your", "they", "for", "into", "most", "through", "about"]);

function meaningfulWords(value: string) {
  return new Set(value.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((word) => word.length > 3 && !stop.has(word)));
}

export function canonicalLinkedInUrl(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || !["linkedin.com", "www.linkedin.com"].includes(url.hostname.toLowerCase())) return null;
    if (!linkedinPaths.some((prefix) => url.pathname.toLowerCase().startsWith(prefix))) return null;
    return `https://www.linkedin.com${url.pathname.replace(/\/$/, "")}`;
  } catch {
    return null;
  }
}

export function buildLinkupFetchRequest(publishedUrl: string, apiKey: string) {
  return {
    url: "https://api.linkup.so/v1/fetch",
    init: {
      method: "POST",
      headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
      body: JSON.stringify({ url: publishedUrl, extractImages: false, includeRawHtml: false, renderJs: true }),
      cache: "no-store" as const,
    },
  };
}

export function publicationMatchesRewrite(rewrite: string, fetchedContent: string) {
  const expected = meaningfulWords(rewrite);
  const actual = meaningfulWords(fetchedContent);
  if (expected.size < 3 || actual.size < 3) return false;
  const overlap = [...expected].filter((word) => actual.has(word)).length;
  return overlap / Math.min(expected.size, 24) >= 0.35;
}
