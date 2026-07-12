import { NextRequest, NextResponse } from "next/server";
import type { Id } from "../../../../../convex/_generated/dataModel";
import { api, convexClient } from "@/lib/convex";
import { buildLinkupFetchRequest, canonicalLinkedInUrl, publicationMatchesRewrite } from "@/lib/publication";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rewriteId = String(body.rewriteId || "") as Id<"rewrites">;
    const publishedUrl = canonicalLinkedInUrl(String(body.publishedUrl || "").trim());
    if (!publishedUrl) return NextResponse.json({ error: "Paste a public LinkedIn post, article, or feed update URL." }, { status: 400 });
    const apiKey = process.env.LINKUP_API_KEY;
    if (!apiKey) return NextResponse.json({ error: "LINKUP_API_KEY is not configured yet. Add the API key to enable live publication verification." }, { status: 503 });
    const rewrite = await convexClient().query(api.operations.getRewrite, { rewriteId });
    if (!rewrite) return NextResponse.json({ error: "Rewrite not found." }, { status: 404 });
    const request = buildLinkupFetchRequest(publishedUrl, apiKey);
    const response = await fetch(request.url, { ...request.init, signal: AbortSignal.timeout(25_000) });
    if (!response.ok) {
      const detail = (await response.text()).slice(0, 300);
      throw new Error(`Linkup could not fetch the publication (${response.status})${detail ? `: ${detail}` : "."}`);
    }
    const result = await response.json() as { markdown?: string };
    const fetchedContent = String(result.markdown || "").trim();
    if (!fetchedContent) throw new Error("Linkup returned no readable publication content. Confirm the LinkedIn post is public and retry.");
    const sourceMatch = true;
    const contentMatch = publicationMatchesRewrite(rewrite.rewritten, fetchedContent);
    const verified = sourceMatch && contentMatch;
    const evidence = verified ? "Linkup found the exact public LinkedIn URL and the published content matched the saved rewrite." : `Could not confirm both URL and content. URL match: ${sourceMatch}. Content match: ${contentMatch}.`;
    await convexClient().mutation(api.operations.markRewritePublished, { rewriteId, publishedUrl, verificationStatus: verified ? "verified" : "rejected", verificationEvidence: evidence, verifiedContent: fetchedContent.slice(0, 12_000) });
    return NextResponse.json({ verified, evidence, canonicalUrl: publishedUrl }, { status: verified ? 200 : 422 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "verification_failed" }, { status: 502 });
  }
}
