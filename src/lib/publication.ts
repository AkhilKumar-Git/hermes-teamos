const stop = new Set(["the", "and", "that", "this", "with", "from", "have", "your", "they", "for", "into", "most", "through", "about"]);

function meaningfulWords(value: string) {
  return new Set(value.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((word) => word.length > 3 && !stop.has(word)));
}

export function publicationMatchesRewrite(rewrite: string, fetchedContent: string) {
  const expected = meaningfulWords(rewrite);
  const actual = meaningfulWords(fetchedContent);
  if (expected.size < 3 || actual.size < 3) return false;
  const overlap = [...expected].filter((word) => actual.has(word)).length;
  return overlap / Math.min(expected.size, 24) >= 0.35;
}
