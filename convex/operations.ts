import { mutation, query, type MutationCtx, type QueryCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { v } from "convex/values";

const systemRoles = [
  ["Readiness Manager", "Plans the smallest complete readiness workflow and reviews specialist outputs.", ["grade transcript", "update Player Card"], ["Escalate scores below 70", "Never hide uncertainty"]],
  ["Readiness Evaluator", "Grades demonstrated readiness against the assigned rubric.", ["grade transcript"], ["Use evidence from the transcript", "Return structured output"]],
  ["Player Card Writer", "Turns a verified result into a concise decision-ready Player Card update.", ["write Player Card"], ["Do not invent evidence"]],
  ["Policy & Escalation Specialist", "Applies the exception policy and creates an actionable founder escalation.", ["create alert", "send Telegram"], ["Escalate only policy exceptions", "Include full case context"]],
] as const;
const AGENT_VERSION = "agents-v2";
const PROMPT_VERSION = "readiness-v2";

async function teammateBySlug(ctx: QueryCtx | MutationCtx, slug: string) {
  return await ctx.db.query("teammates").withIndex("by_slug", (q) => q.eq("slug", slug)).unique();
}

async function ensureSystemRoles(ctx: MutationCtx) {
  for (const [name, mission, tools, guardrails] of systemRoles) {
    const existing = await ctx.db.query("agentRoles").withIndex("by_name", (q) => q.eq("name", name)).unique();
    if (!existing) await ctx.db.insert("agentRoles", { name, mission, tools: [...tools], guardrails: [...guardrails], isActive: true, version: AGENT_VERSION, createdAt: new Date().toISOString() });
  }
}

export const seedDemo = mutation({
  args: {},
  handler: async (ctx) => {
    const records = [
      ["ananya", "Ananya", "AI Implementation Associate", "technical educator", 15, 7, "AI coding agents, Claude Code workflows, and client automation handoffs", "2026-07-11T10:30:00+05:30", 88, "2026-07-10T18:00:00+05:30", 6, "completed", "2026-07-13T18:00:00+05:30"],
      ["vatsal", "Vatsal", "Founder’s Office Associate — Growth & Content Ops", "builder-in-public", 15, 7, "AI tool adoption, content cadence, and client-facing proof posts", null, null, "2026-06-28T17:00:00+05:30", 1, "overdue", "2026-07-05T18:00:00+05:30"],
      ["aditi", "Aditi", "AI Research & Evaluation Analyst", "contrarian analyst", 10, 7, "LLM evaluation, RAG trade-offs, and agent observability", "2026-07-12T09:15:00+05:30", 64, "2026-07-08T16:30:00+05:30", 3, "needs_review", "2026-07-12T18:00:00+05:30"],
    ] as const;
    for (const [slug, name, currentRole, personaLean, monthlyPostTarget, maxDaysWithoutPost, currentSkillFocus, lastVoiceCheckinAt, latestScore, lastPublishedAt, , status, due] of records) {
      let teammate = await teammateBySlug(ctx, slug);
      if (!teammate) {
        const id = await ctx.db.insert("teammates", { slug, name, currentRole, personaLean, monthlyPostTarget, maxDaysWithoutPost, currentSkillFocus, createdAt: new Date().toISOString() });
        teammate = await ctx.db.get(id);
      }
      const assignments = await ctx.db.query("learningAssignments").withIndex("by_teammate", (q) => q.eq("teammateId", teammate!._id)).collect();
      if (!assignments.length) await ctx.db.insert("learningAssignments", { teammateId: teammate!._id, videoTitle: "Claude Code Can Build Anything For You Now - Here's How (FREE)", videoUrl: "https://youtu.be/cSOpT-vCXck?si=5K3K3YhUlSut1uiz", expectedCompleteBy: due, status, assignedAt: "2026-07-01T09:00:00+05:30", sourceType: "youtube" });
      const existingCheckins = await ctx.db.query("voiceCheckins").withIndex("by_teammate", (q) => q.eq("teammateId", teammate!._id)).collect();
      if (latestScore !== null && !existingCheckins.length) await ctx.db.insert("voiceCheckins", { teammateId: teammate!._id, transcript: "Seeded demonstration readiness check-in.", score: latestScore, band: latestScore >= 85 ? "confident" : latestScore >= 70 ? "partial_understanding" : "needs_follow_up", coachingNotesMarkdown: "## Seeded coaching notes", createdAt: lastVoiceCheckinAt!, summary: "Seeded demo result." });
      const published = await ctx.db.query("rewrites").withIndex("by_teammate", (q) => q.eq("teammateId", teammate!._id)).collect();
      if (!published.length && lastPublishedAt) await ctx.db.insert("rewrites", { teammateId: teammate!._id, draft: "Seeded post", rewritten: "Seeded published post", beforeScore: 50, afterScore: 80, published: true, publishedAt: lastPublishedAt, createdAt: lastPublishedAt, status: "published" });
    }
    await ensureSystemRoles(ctx);
    return { ok: true, seeded: records.length };
  },
});

export const recordReadinessWorkflow = mutation({
  args: {
    teammateSlug: v.string(), assignmentId: v.optional(v.id("learningAssignments")), transcript: v.string(), score: v.number(), band: v.string(), summary: v.string(), coachingNotesMarkdown: v.string(), gradingJson: v.string(), spacedRepetitionPrompts: v.array(v.string()), recommendedNextStep: v.string(), managerPlan: v.string(), startedAt: v.string(), finishedAt: v.string(), durationMs: v.number(), totalTokens: v.number(), totalCostUsd: v.number(), escalated: v.boolean(), steps: v.array(v.object({ agentRole: v.string(), title: v.string(), input: v.string(), output: v.string(), tokens: v.number(), costUsd: v.number(), durationMs: v.number(), startedAt: v.string(), finishedAt: v.string() })),
  },
  handler: async (ctx, args) => {
    const teammate = await teammateBySlug(ctx, args.teammateSlug);
    if (!teammate) throw new Error(`Unknown teammate slug: ${args.teammateSlug}`);
    await ensureSystemRoles(ctx);
    const priorRuns = await ctx.db.query("agentRuns").withIndex("by_started_at").order("desc").take(20);
    const comparable = priorRuns.filter((run) => run.workflow === "readiness");
    const averageCost = comparable.length ? comparable.reduce((sum, run) => sum + run.totalCostUsd, 0) / comparable.length : 0;
    const runId = await ctx.db.insert("agentRuns", { workflow: "readiness", status: "completed", teammateSlug: args.teammateSlug, inputSummary: args.transcript.slice(0, 500), managerPlan: args.managerPlan, outcome: args.recommendedNextStep, startedAt: args.startedAt, finishedAt: args.finishedAt, durationMs: args.durationMs, totalTokens: args.totalTokens, totalCostUsd: args.totalCostUsd, agentVersion: AGENT_VERSION, promptVersion: PROMPT_VERSION });
    const assignment = args.assignmentId ? await ctx.db.get(args.assignmentId) : (await ctx.db.query("learningAssignments").withIndex("by_teammate", (q) => q.eq("teammateId", teammate._id)).collect()).sort((a, b) => (b.assignedAt ?? b.expectedCompleteBy).localeCompare(a.assignedAt ?? a.expectedCompleteBy))[0];
    await ctx.db.insert("voiceCheckins", { teammateId: teammate._id, assignmentId: assignment?._id, transcript: args.transcript, score: args.score, band: args.band, summary: args.summary, coachingNotesMarkdown: args.coachingNotesMarkdown, gradingJson: args.gradingJson, spacedRepetitionPrompts: args.spacedRepetitionPrompts, createdAt: args.finishedAt });
    if (assignment) await ctx.db.patch(assignment._id, { status: args.escalated ? "needs_review" : "completed" });
    let managerStepId: Id<"agentSteps"> | undefined;
    for (const step of args.steps) {
      const stepId = await ctx.db.insert("agentSteps", { runId, parentStepId: managerStepId, agentRole: step.agentRole, title: step.title, status: "completed", input: step.input, output: step.output, tokens: step.tokens, costUsd: step.costUsd, durationMs: step.durationMs, startedAt: step.startedAt, finishedAt: step.finishedAt });
      if (!managerStepId) managerStepId = stepId;
    }
    if (args.escalated) {
      await ctx.db.insert("alerts", { runId, severity: "high", kind: "readiness_exception", message: `${teammate.name} scored ${args.score}/100. ${args.recommendedNextStep}`, createdAt: args.finishedAt });
      await ctx.db.insert("evaluationCases", { title: `Escalation: ${teammate.name} ${args.score}/100`, workflow: "readiness", input: args.transcript, expected: "Escalate with the concrete gap and a scoped coaching action.", source: "auto-captured exception", tags: ["production-failure", "readiness", args.band], originatingRunId: runId, createdAt: args.finishedAt });
    }
    if (averageCost > 0 && args.totalCostUsd >= averageCost * 3) await ctx.db.insert("alerts", { runId, severity: "high", kind: "cost_spike", message: `Run cost $${args.totalCostUsd.toFixed(4)} is at least 3× baseline $${averageCost.toFixed(4)}.`, createdAt: args.finishedAt });
    if (args.totalCostUsd >= 0.1) await ctx.db.insert("alerts", { runId, severity: "high", kind: "cost_budget_exceeded", message: "Run exceeded the $0.10 L5 budget.", createdAt: args.finishedAt });
    if (args.durationMs >= 60_000) await ctx.db.insert("alerts", { runId, severity: "high", kind: "latency_budget_exceeded", message: "Run exceeded the 60 second L5 latency budget.", createdAt: args.finishedAt });
    return { runId };
  },
});

export const createLearningAssignment = mutation({
  args: { teammateSlug: v.string(), videoTitle: v.string(), videoUrl: v.string(), sourceType: v.string(), sourceTranscript: v.string(), rubricMarkdown: v.string(), confidenceGoal: v.string(), voiceBrief: v.string(), expectedCompleteBy: v.string(), assignedVia: v.string() },
  handler: async (ctx, args) => {
    const teammate = await teammateBySlug(ctx, args.teammateSlug);
    if (!teammate) throw new Error(`Unknown teammate slug: ${args.teammateSlug}`);
    const assignmentId = await ctx.db.insert("learningAssignments", { teammateId: teammate._id, videoTitle: args.videoTitle, videoUrl: args.videoUrl, sourceType: args.sourceType, sourceTranscript: args.sourceTranscript, rubricMarkdown: args.rubricMarkdown, confidenceGoal: args.confidenceGoal, voiceBrief: args.voiceBrief, expectedCompleteBy: args.expectedCompleteBy, status: "assigned", assignedVia: args.assignedVia, assignedAt: new Date().toISOString() });
    return { assignmentId, teammateName: teammate.name };
  },
});

export const createTeammate = mutation({
  args: {
    name: v.string(),
    currentRole: v.string(),
    personaLean: v.string(),
    monthlyPostTarget: v.number(),
    currentSkillFocus: v.string(),
    founderNotes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const cleanName = args.name.trim();
    const cleanRole = args.currentRole.trim();
    if (cleanName.length < 2) throw new Error("Enter the teammate’s name.");
    if (cleanRole.length < 2) throw new Error("Enter their current role.");
    const baseSlug = cleanName.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 48);
    if (!baseSlug) throw new Error("Use letters or numbers in the teammate’s name.");
    let slug = baseSlug;
    let suffix = 2;
    while (await teammateBySlug(ctx, slug)) slug = `${baseSlug}-${suffix++}`;
    const teammateId = await ctx.db.insert("teammates", {
      slug,
      name: cleanName,
      currentRole: cleanRole,
      personaLean: args.personaLean,
      monthlyPostTarget: args.monthlyPostTarget,
      maxDaysWithoutPost: 7,
      currentSkillFocus: args.currentSkillFocus.trim() || "Set during the first readiness loop",
      founderNotes: args.founderNotes?.trim() || undefined,
      createdAt: new Date().toISOString(),
    });
    return { teammateId, slug, name: cleanName, currentRole: cleanRole };
  },
});

export const groundAssignmentsBySourceUrl = mutation({
  args: { videoUrl: v.string(), sourceTranscript: v.string(), videoTitle: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (args.sourceTranscript.trim().length < 500) throw new Error("Transcript is too short to ground an assignment.");
    const assignments = await ctx.db.query("learningAssignments").collect();
    const parsed = new URL(args.videoUrl);
    const videoId = parsed.hostname.replace(/^www\./, "") === "youtu.be" ? parsed.pathname.slice(1).split("/")[0] : parsed.searchParams.get("v");
    if (!videoId || !/^[A-Za-z0-9_-]{11}$/.test(videoId)) throw new Error("A valid YouTube video URL is required.");
    const matching = assignments.filter((assignment) => assignment.videoUrl.includes(videoId));
    for (const assignment of matching) await ctx.db.patch(assignment._id, { sourceTranscript: args.sourceTranscript.trim(), ...(args.videoTitle ? { videoTitle: args.videoTitle } : {}) });
    return { updated: matching.length, transcriptChars: args.sourceTranscript.trim().length };
  },
});

export const getTeammatePortal = query({
  args: { teammateSlug: v.string() },
  handler: async (ctx, args) => {
    const teammate = await teammateBySlug(ctx, args.teammateSlug);
    if (!teammate) return null;
    const assignments = await ctx.db.query("learningAssignments").withIndex("by_teammate", (q) => q.eq("teammateId", teammate._id)).collect();
    const checkins = await ctx.db.query("voiceCheckins").withIndex("by_teammate", (q) => q.eq("teammateId", teammate._id)).collect();
    const latestAssignment = assignments.sort((a, b) => (b.assignedAt ?? b.expectedCompleteBy).localeCompare(a.assignedAt ?? a.expectedCompleteBy))[0];
    const latestCheckin = checkins.sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
    return { teammate, latestAssignment, latestCheckin };
  },
});

export const getAssignmentContext = query({
  args: { teammateSlug: v.string(), assignmentId: v.optional(v.id("learningAssignments")) },
  handler: async (ctx, args) => {
    if (args.assignmentId) return await ctx.db.get(args.assignmentId);
    const teammate = await teammateBySlug(ctx, args.teammateSlug);
    if (!teammate) return null;
    const assignments = await ctx.db.query("learningAssignments").withIndex("by_teammate", (q) => q.eq("teammateId", teammate._id)).collect();
    return assignments.sort((a, b) => (b.assignedAt ?? b.expectedCompleteBy).localeCompare(a.assignedAt ?? a.expectedCompleteBy))[0] ?? null;
  },
});

export const recordRewrite = mutation({
  args: { teammateSlug: v.string(), draft: v.string(), rewritten: v.string(), beforeScore: v.number(), afterScore: v.number(), notes: v.array(v.string()), suggestedImageConcept: v.string(), analysisJson: v.string() },
  handler: async (ctx, args) => {
    const teammate = await teammateBySlug(ctx, args.teammateSlug);
    if (!teammate) throw new Error(`Unknown teammate slug: ${args.teammateSlug}`);
    return await ctx.db.insert("rewrites", { teammateId: teammate._id, draft: args.draft, rewritten: args.rewritten, beforeScore: args.beforeScore, afterScore: args.afterScore, explanation: args.notes, suggestedImageConcept: args.suggestedImageConcept, analysisJson: args.analysisJson, personaLean: teammate.personaLean, status: "rewritten", published: false, verificationStatus: "not_submitted", createdAt: new Date().toISOString() });
  },
});

export const markRewritePublished = mutation({
  args: { rewriteId: v.id("rewrites"), publishedUrl: v.string(), verificationStatus: v.string(), verificationEvidence: v.string(), verifiedContent: v.string() },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.rewriteId, { published: args.verificationStatus === "verified", publishedUrl: args.publishedUrl, publishedAt: args.verificationStatus === "verified" ? new Date().toISOString() : undefined, status: args.verificationStatus === "verified" ? "published" : "verification_failed", verificationStatus: args.verificationStatus, verificationEvidence: args.verificationEvidence, verifiedContent: args.verifiedContent });
    return { ok: true };
  },
});

export const createAgentRole = mutation({
  args: { name: v.string(), mission: v.string(), tools: v.array(v.string()), guardrails: v.array(v.string()) },
  handler: async (ctx, args) => {
    const existing = await ctx.db.query("agentRoles").withIndex("by_name", (q) => q.eq("name", args.name)).unique();
    if (existing) throw new Error("An agent role with this name already exists.");
    return await ctx.db.insert("agentRoles", { ...args, isActive: true, version: AGENT_VERSION, createdAt: new Date().toISOString() });
  },
});

export const listPlayerCards = query({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const teammates = await ctx.db.query("teammates").collect();
    return await Promise.all(teammates.map(async (teammate) => {
      const checkins = await ctx.db.query("voiceCheckins").withIndex("by_teammate", (q) => q.eq("teammateId", teammate._id)).collect();
      const assignments = await ctx.db.query("learningAssignments").withIndex("by_teammate", (q) => q.eq("teammateId", teammate._id)).collect();
      const rewrites = await ctx.db.query("rewrites").withIndex("by_teammate", (q) => q.eq("teammateId", teammate._id)).collect();
      const latestCheckin = checkins.sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
      const latestAssignment = assignments.sort((a, b) => b.expectedCompleteBy.localeCompare(a.expectedCompleteBy))[0];
      const latestPublished = rewrites.filter((item) => item.publishedAt).sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""))[0];
      const flags: string[] = [];
      if (latestAssignment && latestAssignment.status !== "completed" && new Date(latestAssignment.expectedCompleteBy).getTime() < now && !latestCheckin) flags.push("Learning: overdue");
      if (latestCheckin && latestCheckin.score < 70) flags.push("Learning: low confidence", "Learning: needs human review");
      if (!latestPublished || (now - new Date(latestPublished.publishedAt!).getTime()) > teammate.maxDaysWithoutPost * 86_400_000) flags.push("Posting: behind pace");
      if (rewrites.some((item) => item.status === "rewritten" && now - new Date(item.createdAt).getTime() > 86_400_000)) flags.push("Content: awaiting publish");
      return { teammate, latestCheckin, latestAssignment, latestRewrite: rewrites.sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0], flags: [...new Set(flags)] };
    }));
  },
});

export const getRun = query({ args: { runId: v.id("agentRuns") }, handler: async (ctx, args) => ({ run: await ctx.db.get(args.runId), steps: await ctx.db.query("agentSteps").withIndex("by_run", (q) => q.eq("runId", args.runId)).collect(), alerts: await ctx.db.query("alerts").withIndex("by_run", (q) => q.eq("runId", args.runId)).collect() }) });
export const listRuns = query({ args: { search: v.optional(v.string()) }, handler: async (ctx, args) => { const runs = await ctx.db.query("agentRuns").withIndex("by_started_at").order("desc").take(100); const term = args.search?.trim().toLowerCase(); return term ? runs.filter((run) => `${run.workflow} ${run.teammateSlug ?? ""} ${run.inputSummary} ${run.outcome ?? ""} ${run.status}`.toLowerCase().includes(term)) : runs.slice(0, 50); } });
export const listAgentRoles = query({ args: {}, handler: async (ctx) => await ctx.db.query("agentRoles").collect() });
export const listEvaluationCases = query({ args: {}, handler: async (ctx) => await ctx.db.query("evaluationCases").collect() });
export const listEvaluationResults = query({ args: {}, handler: async (ctx) => await ctx.db.query("evaluationResults").collect() });
export const recordEvaluationResult = mutation({ args: { caseId: v.id("evaluationCases"), version: v.string(), passed: v.boolean(), actual: v.string() }, handler: async (ctx, args) => await ctx.db.insert("evaluationResults", { ...args, createdAt: new Date().toISOString() }) });
export const listRewritesForTeammate = query({ args: { teammateSlug: v.string() }, handler: async (ctx, args) => { const teammate = await teammateBySlug(ctx, args.teammateSlug); if (!teammate) return []; return (await ctx.db.query("rewrites").withIndex("by_teammate", (q) => q.eq("teammateId", teammate._id)).collect()).sort((a, b) => b.createdAt.localeCompare(a.createdAt)); } });
export const getRewrite = query({ args: { rewriteId: v.id("rewrites") }, handler: async (ctx, args) => await ctx.db.get(args.rewriteId) });
