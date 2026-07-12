export type TeammateLike = {
  lastVoiceCheckinAt: string | null;
  latestReadinessScore: number | null;
  lastPublishedPostAt: string | null;
  maxDaysWithoutPost: number;
  latestLearningAssignment?: { expectedCompleteBy: string; status: string } | null;
};

const dayMs = 24 * 60 * 60 * 1000;

export function computeFlags(teammate: TeammateLike, now = new Date()) {
  const flags: string[] = [];
  const assignment = teammate.latestLearningAssignment;

  if (assignment && assignment.status !== "completed") {
    const due = new Date(assignment.expectedCompleteBy);
    if (Number.isFinite(due.getTime()) && due < now && !teammate.lastVoiceCheckinAt) {
      flags.push("Learning: overdue");
    }
  }

  if (typeof teammate.latestReadinessScore === "number" && teammate.latestReadinessScore < 70) {
    flags.push("Learning: low confidence");
    flags.push("Learning: needs human review");
  }

  if (teammate.lastPublishedPostAt) {
    const lastPost = new Date(teammate.lastPublishedPostAt);
    const daysSincePost = (now.getTime() - lastPost.getTime()) / dayMs;
    if (daysSincePost > teammate.maxDaysWithoutPost) flags.push("Posting: behind pace");
  } else {
    flags.push("Posting: behind pace");
  }

  return Array.from(new Set(flags));
}

export function scoreBand(score: number | null | undefined) {
  if (typeof score !== "number") return "not_started";
  if (score >= 85) return "confident";
  if (score >= 70) return "partial_understanding";
  return "needs_follow_up";
}
