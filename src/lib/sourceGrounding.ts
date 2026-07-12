export const SHOWCASE_VIDEO_ID = "cSOpT-vCXck";
export const SHOWCASE_VIDEO_TITLE = "Claude Code Can Build Anything For You Now - Here's How (FREE)";

export function extractYouTubeVideoId(value: string) {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    if (host === "youtu.be") return /^[A-Za-z0-9_-]{11}$/.test(url.pathname.slice(1).split("/")[0]) ? url.pathname.slice(1).split("/")[0] : null;
    if (host !== "youtube.com" && host !== "m.youtube.com") return null;
    const candidate = url.pathname.startsWith("/shorts/") || url.pathname.startsWith("/embed/") ? url.pathname.split("/")[2] : url.searchParams.get("v");
    return candidate && /^[A-Za-z0-9_-]{11}$/.test(candidate) ? candidate : null;
  } catch {
    return null;
  }
}

export function resolveShowcaseSource(sourceUrl: string, requestedTitle: string) {
  const videoId = extractYouTubeVideoId(sourceUrl);
  return {
    videoId,
    title: videoId === SHOWCASE_VIDEO_ID ? SHOWCASE_VIDEO_TITLE : requestedTitle.trim(),
  };
}
