import { describe, expect, it } from "vitest";
import { buildReadinessPlan } from "./workflow";

describe("buildReadinessPlan", () => {
  it("spawns a policy specialist only when the readiness result requires an exception", () => {
    const readyPlan = buildReadinessPlan({ score: 88, hasUnresolvedGap: false });
    const exceptionPlan = buildReadinessPlan({ score: 64, hasUnresolvedGap: true });

    expect(readyPlan.specialists).toEqual(["Readiness Evaluator", "Player Card Writer"]);
    expect(exceptionPlan.specialists).toContain("Policy & Escalation Specialist");
    expect(exceptionPlan.escalate).toBe(true);
  });

  it("keeps a complete, transferable case brief for every specialist", () => {
    const plan = buildReadinessPlan({ score: 72, hasUnresolvedGap: false });

    expect(plan.handoff).toMatchObject({
      score: 72,
      businessRule: "Scores below 70 require founder escalation.",
    });
    expect(plan.handoff).toHaveProperty("nextAction");
  });
});
