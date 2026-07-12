import { describe, expect, it } from "vitest";
import { compareRunMetrics, detectRunAlerts, evaluateCapturedCase, summarizeEvaluationVersions } from "./operations";

describe("operations intelligence", () => {
  it("diffs a passing and failing run side by side", () => {
    const diff = compareRunMetrics(
      { status: "completed", totalCostUsd: 0.04, durationMs: 42_000, totalTokens: 900 },
      { status: "failed", totalCostUsd: 0.16, durationMs: 67_000, totalTokens: 1_800 },
    );

    expect(diff.statusChanged).toBe(true);
    expect(diff.costDeltaUsd).toBeCloseTo(0.12);
    expect(diff.durationDeltaMs).toBe(25_000);
    expect(diff.tokenDelta).toBe(900);
  });

  it("alerts on workflow failure, cost spike, and L5 budget violations", () => {
    const alerts = detectRunAlerts(
      { status: "failed", totalCostUsd: 0.16, durationMs: 67_000 },
      { averageCostUsd: 0.04 },
    );

    expect(alerts.map((alert) => alert.kind)).toEqual([
      "workflow_failure",
      "cost_spike",
      "cost_budget_exceeded",
      "latency_budget_exceeded",
    ]);
  });

  it("reports measurable pass-rate gains across versioned evaluations", () => {
    const trend = summarizeEvaluationVersions([
      { version: "v1", passed: true },
      { version: "v1", passed: false },
      { version: "v2", passed: true },
      { version: "v2", passed: true },
    ]);

    expect(trend).toEqual([
      { version: "v1", passed: 1, total: 2, passRate: 50 },
      { version: "v2", passed: 2, total: 2, passRate: 100 },
    ]);
  });

  it("replays an auto-captured readiness exception against current policy", () => {
    const result = evaluateCapturedCase({ title: "Escalation: Aditi 64/100", workflow: "readiness", expected: "Escalate with context." });
    expect(result).toEqual({ passed: true, actual: "Escalated score 64 under the <70 founder-review policy." });
  });
});
