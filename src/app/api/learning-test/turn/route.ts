import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import type { Id } from "../../../../../convex/_generated/dataModel";
import { api, convexClient } from "@/lib/convex";
import { gradeTranscript } from "@/lib/grading";
import { fallbackLearningQuestion, transcriptFromMessages, type TestMessage } from "@/lib/learningTest";
import { buildReadinessPlan, estimateUsage } from "@/lib/workflow";

export async function POST(req: NextRequest) {
  try {
    const body: { teammateSlug?: unknown; assignmentId?: unknown; messages?: unknown } = await req.json();
    const teammateSlug = String(body.teammateSlug || "");
    const assignmentId = String(body.assignmentId || "") as Id<"learningAssignments">;
    const rawMessages: unknown[] = Array.isArray(body.messages) ? body.messages : [];
    const messages = rawMessages.filter((item): item is TestMessage => {
      if (!item || typeof item !== "object") return false;
      const candidate = item as Record<string, unknown>;
      return (candidate.role === "assistant" || candidate.role === "user") && typeof candidate.content === "string";
    });
    const assignment = await convexClient().query(api.operations.getAssignmentContext, { teammateSlug, assignmentId });
    if (!assignment) return NextResponse.json({ error: "assignment_not_found" }, { status: 404 });
    const answers = messages.filter((message) => message.role === "user").length;
    if (answers >= 4) {
      const startedAt = new Date();
      const transcript = transcriptFromMessages(messages);
      const grade = await gradeTranscript({ transcript, teammateName: teammateSlug, referenceMaterial: assignment.sourceTranscript, rubricMarkdown: assignment.rubricMarkdown, confidenceGoal: assignment.confidenceGoal });
      const plan = buildReadinessPlan({ score: grade.score, hasUnresolvedGap: grade.gaps.length > 0 && grade.score < 70 });
      const finishedAt = new Date();
      const managerOutput = JSON.stringify(plan); const evaluatorOutput = JSON.stringify(grade); const cardOutput = `${grade.summary}\n${grade.recommended_next_step}`;
      const steps = [
        { agentRole: plan.manager, title: "Plan mini readiness test", input: assignment.videoTitle, output: managerOutput, ...estimateUsage(assignment.videoTitle, managerOutput), durationMs: 1, startedAt: startedAt.toISOString(), finishedAt: finishedAt.toISOString() },
        { agentRole: "Readiness Evaluator", title: "Grade source-grounded answers", input: transcript, output: evaluatorOutput, ...estimateUsage(transcript, evaluatorOutput), durationMs: Math.max(1, finishedAt.getTime() - startedAt.getTime()), startedAt: startedAt.toISOString(), finishedAt: finishedAt.toISOString() },
        { agentRole: "Player Card Writer", title: "Update live Player Card", input: evaluatorOutput, output: cardOutput, ...estimateUsage(evaluatorOutput, cardOutput), durationMs: 1, startedAt: startedAt.toISOString(), finishedAt: finishedAt.toISOString() },
      ];
      const persisted = await convexClient().mutation(api.operations.recordReadinessWorkflow, { teammateSlug, assignmentId: assignment._id, transcript, score: grade.score, band: grade.band, summary: grade.summary, coachingNotesMarkdown: grade.coaching_notes_markdown, gradingJson: JSON.stringify(grade), spacedRepetitionPrompts: grade.spaced_repetition_prompts, recommendedNextStep: grade.recommended_next_step, managerPlan: managerOutput, startedAt: startedAt.toISOString(), finishedAt: finishedAt.toISOString(), durationMs: finishedAt.getTime() - startedAt.getTime(), totalTokens: steps.reduce((sum, step) => sum + step.tokens, 0), totalCostUsd: Number(steps.reduce((sum, step) => sum + step.costUsd, 0).toFixed(6)), escalated: plan.escalate, steps });
      return NextResponse.json({ done: true, grade, runId: persisted.runId });
    }
    let question = fallbackLearningQuestion(answers, assignment.videoTitle, assignment.rubricMarkdown || "");
    if (process.env.OPENAI_API_KEY) {
      try {
        const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY, timeout: 12_000, maxRetries: 0 });
        const response = await client.chat.completions.create({ model: process.env.OPENAI_MODEL || "gpt-5.4-mini", messages: [{ role: "system", content: `You are Hermes, running a concise readiness conversation. Ask exactly one question. The source URL and source transcript are authoritative; never substitute a different product based on a misleading title. If the title conflicts with the transcript, explicitly name the conflict and follow the transcript. Adapt to the previous answer. Do not reveal scores. Assignment title: ${assignment.videoTitle}. Source URL: ${assignment.videoUrl}. Rubric: ${assignment.rubricMarkdown}. Source excerpt: ${(assignment.sourceTranscript || "").slice(0, 6000)}` }, ...messages.map((message) => ({ role: message.role as "assistant" | "user", content: message.content }))] });
        question = response.choices[0]?.message?.content?.trim() || question;
      } catch { /* deterministic grounded question remains available */ }
    }
    return NextResponse.json({ done: false, question, questionNumber: answers + 1, totalQuestions: 4 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "learning_test_failed" }, { status: 502 });
  }
}
