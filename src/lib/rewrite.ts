import OpenAI from "openai";

export type RewriteResult = {
  rewritten: string;
  beforeScore: number;
  afterScore: number;
  delta: number;
  notes: string[];
};

export function normalizeRewriteScore(value: unknown) {
  const match = String(value ?? "0").match(/\d+(?:\.\d+)?/);
  const raw = match ? Number(match[0]) : 0;
  return Math.round(Math.max(0, Math.min(100, raw <= 10 ? raw * 10 : raw)));
}

export async function rewritePost(draft: string, personaLean = "builder-in-public"): Promise<RewriteResult> {
  if (!process.env.OPENAI_API_KEY) return demoRewrite(draft, personaLean);

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const model = process.env.OPENAI_MODEL || "gpt-5.4-mini";
  const response = await client.chat.completions.create({
    model,
    messages: [
      { role: "system", content: "Rewrite LinkedIn drafts in Buildable Labs voice: execution-first, premium, no-hype, proof-driven. Use a sharp story or contrarian opening, short rhythmic paragraphs, concrete proof, and an invitation-style CTA. Preserve the author's real claim and avoid generic AI language. Return JSON with rewritten, beforeScore, afterScore, delta, notes. All scores must be integers on a 0-100 scale." },
      { role: "user", content: `Persona lean: ${personaLean}\n\nDraft:\n${draft}` },
    ],
    response_format: { type: "json_object" },
  });
  const parsed = JSON.parse(response.choices[0]?.message?.content || "{}");
  const beforeScore = normalizeRewriteScore(parsed.beforeScore);
  const afterScore = normalizeRewriteScore(parsed.afterScore);
  return {
    rewritten: String(parsed.rewritten || draft),
    beforeScore,
    afterScore,
    delta: Math.max(0, afterScore - beforeScore),
    notes: Array.isArray(parsed.notes) ? parsed.notes.map(String) : ["Sharpened structure, specificity, and Buildable voice."],
  };
}

function demoRewrite(draft: string, personaLean: string): RewriteResult {
  const rewritten = `Most teams do not have an AI tooling problem.\n\nThey have a proof problem.\n\nA teammate watches a 77-minute masterclass. Everyone assumes they understood it. Then the project starts, and the gaps show up in the client build.\n\nThat is why we are building TeamOS for Teams.\n\nNot a dashboard.\n\nA living Player Card that checks whether someone can actually apply what they learned. Voice check-in. Readiness score. Coaching notes. Founder escalation when things stall.\n\nThe future of lean teams is not more status updates.\n\nIt is proof loops.\n\nWould you trust a teammate based on attendance — or based on demonstrated readiness?`;
  return {
    rewritten,
    beforeScore: 52,
    afterScore: 86,
    delta: 34,
    notes: [
      `Blended ${personaLean} with Buildable Labs execution-first voice.`,
      "Reframed generic draft into a pain → proof → product loop.",
      "Added sharper hook, stronger contrast, and CTA.",
    ],
  };
}
