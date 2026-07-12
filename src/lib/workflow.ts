export type ReadinessPlanInput = {
  score: number;
  hasUnresolvedGap: boolean;
};

export type ReadinessPlan = {
  manager: "Readiness Manager";
  specialists: string[];
  escalate: boolean;
  handoff: {
    score: number;
    businessRule: string;
    nextAction: string;
    hasUnresolvedGap: boolean;
  };
};

export function buildReadinessPlan({ score, hasUnresolvedGap }: ReadinessPlanInput): ReadinessPlan {
  const escalate = score < 70 || hasUnresolvedGap;
  const specialists = ["Readiness Evaluator", "Player Card Writer"];

  if (escalate) specialists.push("Policy & Escalation Specialist");

  return {
    manager: "Readiness Manager",
    specialists,
    escalate,
    handoff: {
      score,
      hasUnresolvedGap,
      businessRule: "Scores below 70 require founder escalation.",
      nextAction: escalate
        ? "Create a founder escalation with the top gap and a scoped coaching action."
        : "Update the Player Card and release the teammate to the recommended next step.",
    },
  };
}

export function estimateUsage(input: string, output: string) {
  const tokens = Math.ceil((input.length + output.length) / 4);
  // Configurable so provider pricing can be kept current without touching traces.
  const costUsd = Number(((tokens / 1_000_000) * Number(process.env.OPENAI_INPUT_COST_PER_MILLION || 0.15)).toFixed(6));
  return { tokens, costUsd };
}
