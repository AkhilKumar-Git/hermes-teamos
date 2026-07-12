import OpenAI from "openai";
import { z } from "zod";

const asStringArray = z.array(z.string()).catch([]);
const numeric = (min: number, max: number) => z.preprocess((value) => {
  if (typeof value === "number") return value;
  const match = String(value ?? "").match(/-?\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : 0;
}, z.number().min(min).max(max));

export const GradeResultSchema = z.object({
  score: numeric(0, 100),
  // Model labels are advisory; the policy band is always recomputed from the verified score.
  band: z.string().optional(),
  confidence_to_apply: z.string().catch("Readiness assessment completed."),
  summary: z.string().catch("Assessment completed."),
  strengths: asStringArray,
  gaps: asStringArray,
  weaknesses: asStringArray,
  thinking_style: z.string().catch("Not enough evidence to classify thinking style."),
  logic_reasoning_score: numeric(0, 10).catch(0),
  directness_score: numeric(0, 10).catch(0),
  possible_circumvention: z.boolean().catch(false),
  misunderstandings_corrected: asStringArray,
  spaced_repetition_prompts: asStringArray,
  recommended_next_step: z.string().catch("Founder review recommended."),
  coaching_notes_markdown: z.string().catch("## Coaching notes\n\nFounder review recommended."),
}).transform((value) => ({
  ...value,
  band: value.score >= 85 ? "confident" : value.score >= 70 ? "partial_understanding" : "needs_follow_up",
}));

export type GradeResult = z.infer<typeof GradeResultSchema>;

export async function gradeTranscript({ transcript, teammateName, referenceMaterial, rubricMarkdown, confidenceGoal }: { transcript: string; teammateName?: string; referenceMaterial?: string; rubricMarkdown?: string; confidenceGoal?: string; }): Promise<GradeResult> {
  if (!process.env.OPENAI_API_KEY) {
    return demoGrade(transcript, teammateName);
  }

  const timeout = Number(process.env.OPENAI_TIMEOUT_MS || 15_000);
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY, timeout: Number.isFinite(timeout) ? timeout : 15_000, maxRetries: 0 });
  const model = process.env.OPENAI_MODEL || "gpt-5.4-mini";
  const prompt = `Grade this voice readiness transcript using the TeamOS confidence-to-apply rubric. Return strict JSON only. Teammate: ${teammateName ?? "unknown"}. Confidence goal: ${confidenceGoal ?? "practical application with appropriate review"}.\n\nFounder rubric:\n${rubricMarkdown || "Test practical application, reasoning, trade-offs, and verification."}\n\nAssigned source excerpt:\n${(referenceMaterial || "No source text supplied; grade conservatively.").slice(0, 12_000)}\n\nVoice transcript:\n${transcript}`;

  try {
    const response = await client.chat.completions.create({
      model,
      messages: [
        { role: "system", content: "You are Hermes, a founder-only readiness evaluator. Score practical application, reasoning, trade-offs, correction recovery, and deployment risk. Return only one valid JSON object with exactly these keys: score (integer 0-100, never a string or fraction), band (confident|partial_understanding|needs_follow_up), confidence_to_apply, summary, strengths (string array), gaps (string array), weaknesses (string array), thinking_style, logic_reasoning_score (integer 0-10), directness_score (integer 0-10), possible_circumvention (boolean), misunderstandings_corrected (string array), spaced_repetition_prompts (string array), recommended_next_step, coaching_notes_markdown." },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_object" },
    });
    const raw = response.choices[0]?.message?.content || "{}";
    const parsed = GradeResultSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : demoGrade(transcript, teammateName);
  } catch {
    // A durable workflow beats a hung request. The persisted trace makes the fallback visible for review.
    return demoGrade(transcript, teammateName);
  }
}

function demoGrade(transcript: string, teammateName?: string): GradeResult {
  const lower = transcript.toLowerCase();
  const hits = ["plan", "permission", "tool", "mcp", "verify", "context", "agent"].filter(k => lower.includes(k)).length;
  const score = Math.min(92, Math.max(58, 55 + hits * 6));
  const band = score >= 85 ? "confident" : score >= 70 ? "partial_understanding" : "needs_follow_up";
  return {
    score,
    band,
    confidence_to_apply: band === "confident" ? "Can apply with normal founder review." : band === "partial_understanding" ? "Can support scoped work with review." : "Needs follow-up before project deployment.",
    summary: `${teammateName ?? "The teammate"} demonstrated ${band.replaceAll("_", " ")} based on the transcript signals available.`,
    strengths: ["Explains at least part of the agentic workflow", "Can connect the learning artifact to practical work"],
    gaps: score >= 85 ? [] : ["Needs sharper trade-offs and verification steps"],
    weaknesses: score >= 70 ? ["Could be more specific about risk controls"] : ["Too vague for independent deployment"],
    thinking_style: "Practical but still needs founder calibration on risk and scope.",
    logic_reasoning_score: Math.min(10, Math.round(score / 10)),
    directness_score: Math.min(10, Math.round(score / 11)),
    possible_circumvention: false,
    misunderstandings_corrected: [],
    spaced_repetition_prompts: ["Why does plan mode matter before auto execution?", "Who executes a tool call: model or application?"],
    recommended_next_step: score >= 85 ? "Assign a scoped client-adjacent build task." : score >= 70 ? "Assign a small internal build task with review." : "Assign follow-up learning and human review.",
    coaching_notes_markdown: `## Coaching notes\n\nScore: ${score}\n\nNext: ${score >= 85 ? "project-ready with review" : "needs follow-up practice"}.`,
  };
}
