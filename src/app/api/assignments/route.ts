import { NextRequest, NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { api, convexClient } from "@/lib/convex";
import { normalizeAssignmentInput } from "@/lib/assignment";
import { buildTelegramAssignmentMessage, buildTelegramShareUrl } from "@/lib/telegramAssignment";

async function cachedTranscriptFor(url: string) {
  if (!url.includes("cSOpT-vCXck")) return "";
  const raw = await readFile(path.join(process.cwd(), "youtube-transcript-cSOpT-vCXck.json"), "utf8");
  const parsed = JSON.parse(raw) as { full_text?: string };
  return parsed.full_text || "";
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const sourceUrl = String(body.sourceUrl || "");
    const cachedTranscript = body.sourceType === "youtube" ? await cachedTranscriptFor(sourceUrl) : "";
    const assignment = normalizeAssignmentInput({
      teammateSlug: String(body.teammateSlug || ""),
      sourceType: body.sourceType === "markdown" || body.sourceType === "transcript" || body.sourceType === "srt" ? body.sourceType : "youtube",
      sourceUrl,
      title: String(body.title || ""),
      expectedCompleteBy: String(body.expectedCompleteBy || ""),
      confidenceGoal: String(body.confidenceGoal || ""),
      rubricMarkdown: String(body.rubricMarkdown || ""),
      sourceTranscript: cachedTranscript || String(body.sourceTranscript || ""),
    });
    if (!assignment.sourceTranscript) return NextResponse.json({ error: "Paste the document/transcript content so the voice agent can be grounded in the actual material. The showcase YouTube URL is grounded automatically." }, { status: 400 });
    const result = await convexClient().mutation(api.operations.createLearningAssignment, {
      teammateSlug: assignment.teammateSlug,
      videoTitle: assignment.videoTitle,
      videoUrl: assignment.videoUrl,
      sourceType: assignment.sourceType,
      sourceTranscript: assignment.sourceTranscript,
      rubricMarkdown: assignment.rubricMarkdown,
      confidenceGoal: assignment.confidenceGoal,
      voiceBrief: assignment.voiceBrief,
      expectedCompleteBy: assignment.expectedCompleteBy,
      assignedVia: "founder_portal",
    });
    const portalUrl = `/teammate/${assignment.teammateSlug}`;
    const telegramMessage = buildTelegramAssignmentMessage({ teammateName: result.teammateName, title: assignment.videoTitle, confidenceGoal: assignment.confidenceGoal, expectedCompleteBy: assignment.expectedCompleteBy, portalUrl: new URL(portalUrl, req.nextUrl.origin).toString() });
    return NextResponse.json({ ok: true, assignmentId: result.assignmentId, teammateName: result.teammateName, portalUrl, telegramShareUrl: buildTelegramShareUrl(telegramMessage) }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "assignment_failed" }, { status: 400 });
  }
}
