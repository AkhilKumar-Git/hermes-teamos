import { NextRequest, NextResponse } from "next/server";
import { api, convexClient } from "@/lib/convex";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rewriteId = await convexClient().mutation(api.operations.recordRewrite, {
      teammateSlug: String(body.teammateSlug || ""),
      draft: String(body.draft || ""),
      rewritten: String(body.rewritten || ""),
      beforeScore: Number(body.beforeScore || 0),
      afterScore: Number(body.afterScore || 0),
      notes: Array.isArray(body.notes) ? body.notes.map(String) : [],
      suggestedImageConcept: String(body.suggestedImageConcept || ""),
      analysisJson: JSON.stringify(body.analysis || {}),
    });
    return NextResponse.json({ ok: true, rewriteId }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "save_failed" }, { status: 400 });
  }
}
