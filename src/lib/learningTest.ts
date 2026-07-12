export type TestMessage = { role: "assistant" | "user"; content: string };

export function fallbackLearningQuestion(index: number, title: string, rubric: string) {
  const rubricCue = rubric.split(/[.\n]/).map((item) => item.trim()).filter(Boolean)[index % Math.max(1, rubric.split(/[.\n]/).filter(Boolean).length)] || "explain one verification step";
  const questions = [
    `In your own words, why does “${title}” matter in the work you do?`,
    `Apply “${title}” to one real client or team task. Be concrete—and address this founder cue: ${rubricCue}.`,
    `What could go wrong if someone applies this material carelessly? Include permissions, tool output, or verification where relevant.`,
    `Teach the core workflow back to me as if I were a new teammate, including the checkpoint before anything ships.`,
  ];
  return questions[Math.min(index, questions.length - 1)];
}

export function transcriptFromMessages(messages: TestMessage[]) {
  return messages.map((message) => `${message.role === "assistant" ? "Hermes" : "Teammate"}: ${message.content}`).join("\n\n");
}
