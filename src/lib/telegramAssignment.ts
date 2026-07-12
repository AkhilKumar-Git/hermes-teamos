type TelegramAssignment = {
  teammateName: string;
  title: string;
  confidenceGoal: string;
  expectedCompleteBy: string;
  portalUrl: string;
};

export function buildTelegramAssignmentMessage(assignment: TelegramAssignment) {
  const due = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(assignment.expectedCompleteBy));
  return [
    `📚 New learning path for ${assignment.teammateName}`,
    "",
    `Topic: ${assignment.title}`,
    `Goal: ${assignment.confidenceGoal}`,
    `Due: ${due} IST`,
    "",
    "Learning path",
    "1. Learn the assigned material",
    "2. Complete the TeamOS voice check",
    "3. Review coaching notes and next steps",
    "",
    `Open assignment: ${assignment.portalUrl}`,
  ].join("\n");
}

export function buildTelegramShareUrl(message: string) {
  return `https://t.me/share/url?url=${encodeURIComponent("")}&text=${encodeURIComponent(message)}`;
}
