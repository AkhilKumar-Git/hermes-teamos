import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { gradeTranscript } from "@/lib/grading";
import { sendTelegram } from "@/lib/telegram";
import { api, convexClient } from "@/lib/convex";
import { buildReadinessPlan, estimateUsage } from "@/lib/workflow";
import type { Id } from "../../../../../convex/_generated/dataModel";

function verifySignature(rawBody: string, signature: string | null) {
  const secret = process.env.ELEVENLABS_WEBHOOK_SECRET;
  if (!secret) return true; // allow local demo until env exists
  if (!signature) return false;
  const digest = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  return crypto.timingSafeEqual(Buffer.from(digest), Buffer.from(signature));
}

export async function POST(req: NextRequest) {
  const startedAt = new Date();
  const raw = await req.text();
  const signature = req.headers.get("elevenlabs-signature") || req.headers.get("x-elevenlabs-signature");
  if (!verifySignature(raw, signature)) return NextResponse.json({ error: "invalid_signature" }, { status: 401 });

  const payload = JSON.parse(raw || "{}");
  const transcript = payload.transcript || payload.data?.transcript || payload.conversation?.transcript || JSON.stringify(payload);
  const variables = payload.dynamic_variables || payload.data?.conversation_initiation_client_data?.dynamic_variables || payload.conversation?.conversation_initiation_client_data?.dynamic_variables || payload.data?.metadata?.dynamic_variables || {};
  const teammateName = payload.teammateName || variables.teammate_name || payload.data?.metadata?.teammateName;
  const teammateSlug = payload.teammateSlug || variables.teammate_slug || payload.data?.metadata?.teammateSlug;
  const assignmentId = (payload.assignmentId || variables.assignment_id || payload.data?.metadata?.assignmentId) as Id<"learningAssignments"> | undefined;
  if (!teammateSlug || typeof teammateSlug !== "string") return NextResponse.json({ error: "missing_teammate_slug" }, { status: 400 });
  const assignment = await convexClient().query(api.operations.getAssignmentContext, { teammateSlug, assignmentId });
  if (!assignment) return NextResponse.json({ error: "assignment_context_not_found" }, { status: 404 });
  const grade = await gradeTranscript({ transcript: typeof transcript === "string" ? transcript : JSON.stringify(transcript), teammateName, referenceMaterial: assignment.sourceTranscript, rubricMarkdown: assignment.rubricMarkdown, confidenceGoal: assignment.confidenceGoal });
  const plan = buildReadinessPlan({ score: grade.score, hasUnresolvedGap: grade.gaps.length > 0 && grade.score < 70 });
  const finishedAt = new Date();
  const transcriptText = typeof transcript === "string" ? transcript : JSON.stringify(transcript);
  const managerOutput = JSON.stringify(plan);
  const managerUsage = estimateUsage(transcriptText, managerOutput);
  const evaluatorOutput = JSON.stringify(grade);
  const evaluatorUsage = estimateUsage(transcriptText, evaluatorOutput);
  const cardOutput = `${grade.summary}\n${grade.recommended_next_step}`;
  const cardUsage = estimateUsage(evaluatorOutput, cardOutput);
  const stepTime = Math.max(1, Math.round((finishedAt.getTime() - startedAt.getTime()) / (plan.specialists.length + 1)));
  const steps = [
    { agentRole: plan.manager, title: "Plan readiness workflow", input: transcriptText.slice(0, 500), output: managerOutput, ...managerUsage, durationMs: stepTime, startedAt: startedAt.toISOString(), finishedAt: finishedAt.toISOString() },
    { agentRole: "Readiness Evaluator", title: "Evaluate demonstrated readiness", input: transcriptText.slice(0, 500), output: evaluatorOutput, ...evaluatorUsage, durationMs: stepTime, startedAt: startedAt.toISOString(), finishedAt: finishedAt.toISOString() },
    { agentRole: "Player Card Writer", title: "Write decision-ready Player Card update", input: evaluatorOutput, output: cardOutput, ...cardUsage, durationMs: stepTime, startedAt: startedAt.toISOString(), finishedAt: finishedAt.toISOString() },
  ];
  if (plan.escalate) {
    const output = `Escalate ${teammateName || teammateSlug}: ${grade.recommended_next_step}`;
    steps.push({ agentRole: "Policy & Escalation Specialist", title: "Apply exception policy", input: evaluatorOutput, output, ...estimateUsage(evaluatorOutput, output), durationMs: stepTime, startedAt: startedAt.toISOString(), finishedAt: finishedAt.toISOString() });
  }
  const totalTokens = steps.reduce((total, step) => total + step.tokens, 0);
  const totalCostUsd = Number(steps.reduce((total, step) => total + step.costUsd, 0).toFixed(6));
  const persisted = await convexClient().mutation(api.operations.recordReadinessWorkflow, {
    teammateSlug,
    assignmentId: assignment._id,
    transcript: transcriptText,
    score: grade.score,
    band: grade.band,
    summary: grade.summary,
    coachingNotesMarkdown: grade.coaching_notes_markdown,
    gradingJson: JSON.stringify(grade),
    spacedRepetitionPrompts: grade.spaced_repetition_prompts,
    recommendedNextStep: grade.recommended_next_step,
    managerPlan: managerOutput,
    startedAt: startedAt.toISOString(),
    finishedAt: finishedAt.toISOString(),
    durationMs: finishedAt.getTime() - startedAt.getTime(),
    totalTokens,
    totalCostUsd,
    escalated: plan.escalate,
    steps,
  });

  if (plan.escalate) {
    await sendTelegram(`⚠️ Readiness exception: ${teammateName || teammateSlug} scored ${grade.score}/100. ${grade.recommended_next_step}\nPlayer Card: ${process.env.NEXT_PUBLIC_APP_URL || ""}/founder/${teammateSlug}`);
  }

  return NextResponse.json({ ok: true, grade, runId: persisted.runId });
}
