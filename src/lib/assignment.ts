export type AssignmentInput = {
  teammateSlug: string;
  sourceType: "youtube" | "markdown" | "transcript" | "srt";
  sourceUrl: string;
  title: string;
  expectedCompleteBy: string;
  confidenceGoal: string;
  rubricMarkdown: string;
  sourceTranscript: string;
};

export function normalizeAssignmentInput(input: AssignmentInput) {
  const teammateSlug = input.teammateSlug.trim();
  const title = input.title.trim();
  const sourceUrl = input.sourceUrl.trim();
  const sourceTranscript = input.sourceTranscript.trim();
  const rubricMarkdown = input.rubricMarkdown.trim();

  if (!teammateSlug) throw new Error("Select a teammate");
  if (!title && !sourceUrl && !sourceTranscript) throw new Error("Learning material is required");
  if (input.sourceType === "youtube" && !/^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\//i.test(sourceUrl)) throw new Error("Enter a valid YouTube URL");
  if (!Number.isFinite(new Date(input.expectedCompleteBy).getTime())) throw new Error("Choose a valid completion date");

  const resolvedTitle = title || (input.sourceType === "youtube" ? "Assigned YouTube learning material" : "Assigned learning material");
  const voiceBrief = [
    `You are coaching this teammate on: ${resolvedTitle}.`,
    sourceUrl ? `Assigned source: ${sourceUrl}` : "",
    `Confidence goal: ${input.confidenceGoal || "Can apply the material with appropriate review"}.`,
    rubricMarkdown ? `Founder rubric:\n${rubricMarkdown}` : "Ask why it matters, how they would apply it, one edge case, and have them teach it back.",
    sourceTranscript ? `Ground every question in this source excerpt:\n${sourceTranscript.slice(0, 8_000)}` : "",
    "Do not quiz trivia. Test practical application, identify one misunderstanding, correct it, and check that the correction landed.",
    "End by saying you will turn this into their readiness score and coaching notes.",
  ].filter(Boolean).join("\n\n");

  return {
    teammateSlug,
    sourceType: input.sourceType,
    videoTitle: resolvedTitle,
    videoUrl: sourceUrl,
    expectedCompleteBy: new Date(input.expectedCompleteBy).toISOString(),
    confidenceGoal: input.confidenceGoal.trim(),
    rubricMarkdown,
    sourceTranscript,
    voiceBrief,
  };
}
