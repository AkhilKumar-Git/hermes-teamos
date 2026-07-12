import { NextRequest, NextResponse } from "next/server";
import { api, convexClient } from "@/lib/convex";
import { evaluateCapturedCase } from "@/lib/operations";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const version = String(body.version || process.env.EVAL_VERSION || "readiness-v2").trim();
  if (!version) return NextResponse.json({ error: "version_required" }, { status: 400 });
  const client = convexClient();
  const cases = await client.query(api.operations.listEvaluationCases);
  const results = [];
  for (const testCase of cases) {
    const result = evaluateCapturedCase(testCase);
    await client.mutation(api.operations.recordEvaluationResult, { caseId: testCase._id, version, ...result });
    results.push({ caseId: testCase._id, ...result });
  }
  const passed = results.filter((result) => result.passed).length;
  return NextResponse.json({ version, passed, total: results.length, passRate: results.length ? Math.round((passed / results.length) * 100) : 0, results });
}
