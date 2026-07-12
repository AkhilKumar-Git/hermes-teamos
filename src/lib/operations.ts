export type RunMetrics = {
  status: string;
  totalCostUsd: number;
  durationMs: number;
  totalTokens?: number;
};

export type RunAlert = {
  kind: "workflow_failure" | "cost_spike" | "cost_budget_exceeded" | "latency_budget_exceeded";
  severity: "medium" | "high";
  message: string;
};

export function compareRunMetrics(baseline: RunMetrics, candidate: RunMetrics) {
  return {
    statusChanged: baseline.status !== candidate.status,
    costDeltaUsd: Number((candidate.totalCostUsd - baseline.totalCostUsd).toFixed(6)),
    durationDeltaMs: candidate.durationMs - baseline.durationMs,
    tokenDelta: (candidate.totalTokens ?? 0) - (baseline.totalTokens ?? 0),
  };
}

export function detectRunAlerts(run: RunMetrics, baseline?: { averageCostUsd: number }): RunAlert[] {
  const alerts: RunAlert[] = [];
  if (run.status !== "completed") alerts.push({ kind: "workflow_failure", severity: "high", message: `Workflow ended with status ${run.status}.` });
  if (baseline && baseline.averageCostUsd > 0 && run.totalCostUsd >= baseline.averageCostUsd * 3) alerts.push({ kind: "cost_spike", severity: "high", message: `Run cost is at least 3× the workflow baseline of $${baseline.averageCostUsd.toFixed(4)}.` });
  if (run.totalCostUsd >= 0.1) alerts.push({ kind: "cost_budget_exceeded", severity: "high", message: "Run exceeded the $0.10 L5 budget." });
  if (run.durationMs >= 60_000) alerts.push({ kind: "latency_budget_exceeded", severity: "high", message: "Run exceeded the 60 second L5 latency budget." });
  return alerts;
}

export function summarizeEvaluationVersions(results: Array<{ version: string; passed: boolean }>) {
  const versions = new Map<string, { passed: number; total: number }>();
  for (const result of results) {
    const current = versions.get(result.version) ?? { passed: 0, total: 0 };
    current.total += 1;
    if (result.passed) current.passed += 1;
    versions.set(result.version, current);
  }
  return [...versions.entries()].sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true })).map(([version, result]) => ({ version, ...result, passRate: Math.round((result.passed / result.total) * 100) }));
}

export function evaluateCapturedCase(testCase: { title: string; workflow: string; expected: string }) {
  if (testCase.workflow !== "readiness") return { passed: false, actual: `No evaluator registered for ${testCase.workflow}.` };
  const score = Number(testCase.title.match(/(\d+)\/100/)?.[1]);
  if (!Number.isFinite(score)) return { passed: false, actual: "Could not recover the readiness score from the captured case." };
  const shouldEscalate = score < 70;
  const expectsEscalation = /escalat/i.test(testCase.expected);
  return {
    passed: shouldEscalate === expectsEscalation,
    actual: shouldEscalate
      ? `Escalated score ${score} under the <70 founder-review policy.`
      : `Released score ${score} without founder escalation under the >=70 policy.`,
  };
}
