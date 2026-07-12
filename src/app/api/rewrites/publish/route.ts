import { NextRequest, NextResponse } from "next/server";
import type { Id } from "../../../../../convex/_generated/dataModel";
import { api, convexClient } from "@/lib/convex";
import { publicationMatchesRewrite } from "@/lib/publication";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rewriteId = String(body.rewriteId || "") as Id<"rewrites">;
    const publishedUrl = String(body.publishedUrl || "").trim();
    if (!/^https:\/\/(www\.)?linkedin\.com\/(posts|pulse)\//i.test(publishedUrl)) return NextResponse.json({ error: "Paste a public LinkedIn post or article URL." }, { status: 400 });
    const apiKey = process.env.LINKUP_API_KEY;
    if (!apiKey) return NextResponse.json({ error: "LINKUP_API_KEY is not configured yet. Add the API key to enable live publication verification." }, { status: 503 });
    const rewrite = await convexClient().query(api.operations.getRewrite, { rewriteId });
    if (!rewrite) return NextResponse.json({ error: "Rewrite not found." }, { status: 404 });
    const url = new URL("https://api.linkup.so/v1/search");
    url.searchParams.set("q", `Fetch and inspect this exact LinkedIn publication URL. Return the published article/post text and whether it is publicly accessible: ${publishedUrl}`);
    url.searchParams.set("depth", "standard");
    url.searchParams.set("outputType", "sourcedAnswer");
    const response = await fetch(url, { headers: { authorization: `Bearer ${apiKey}` }, cache: "no-store" });
    if (!response.ok) throw new Error(`Linkup verification failed (${response.status}).`);
    const result = await response.json() as { answer?: string; sources?: Array<{ url?: string; snippet?: string; name?: string }> };
    const fetchedContent = [result.answer, ...(result.sources || []).map((source) => source.snippet)].filter(Boolean).join("\n");
    const sourceMatch = (result.sources || []).some((source) => source.url && source.url.split("?")[0] === publishedUrl.split("?")[0]);
    const contentMatch = publicationMatchesRewrite(rewrite.rewritten, fetchedContent);
    const verified = sourceMatch && contentMatch;
    const evidence = verified ? "Linkup found the exact public LinkedIn URL and the published content matched the saved rewrite." : `Could not confirm both URL and content. URL match: ${sourceMatch}. Content match: ${contentMatch}.`;
    await convexClient().mutation(api.operations.markRewritePublished, { rewriteId, publishedUrl, verificationStatus: verified ? "verified" : "rejected", verificationEvidence: evidence, verifiedContent: fetchedContent.slice(0, 12_000) });
    return NextResponse.json({ verified, evidence, sources: result.sources || [] }, { status: verified ? 200 : 422 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "verification_failed" }, { status: 502 });
  }
}
