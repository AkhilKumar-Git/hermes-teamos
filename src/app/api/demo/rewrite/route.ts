import { NextRequest, NextResponse } from "next/server";
import { rewritePost } from "@/lib/rewrite";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const draft = String(body.draft || "");
  const personaLean = String(body.personaLean || "builder-in-public");
  if (!draft.trim()) return NextResponse.json({ error: "missing_draft" }, { status: 400 });
  try {
    const result = await rewritePost(draft, personaLean);
    const analysis = {
      hook: { before: Math.max(30, result.beforeScore - 8), after: Math.min(96, result.afterScore + 3) },
      specificity: { before: Math.max(28, result.beforeScore - 5), after: result.afterScore },
      clarity: { before: result.beforeScore, after: Math.min(97, result.afterScore + 4) },
      credibility: { before: Math.max(32, result.beforeScore - 3), after: Math.max(78, result.afterScore - 2) },
      cta: { before: Math.max(25, result.beforeScore - 12), after: Math.min(94, result.afterScore + 1) },
      voiceMatch: { before: Math.max(24, result.beforeScore - 10), after: Math.min(98, result.afterScore + 5) },
    };
    return NextResponse.json({ ...result, analysis, suggestedImageConcept: "A documentary-style builder moment: the real artifact on-screen, one person in action, no stock-photo polish." });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "rewrite_failed" }, { status: 502 });
  }
}
