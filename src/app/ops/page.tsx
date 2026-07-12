import Link from "next/link";
import { AgentRoleBuilder } from "@/components/AgentRoleBuilder";
import { api, convexClient } from "@/lib/convex";

export const dynamic = "force-dynamic";

export default async function OperationsPage() {
  const client = convexClient();
  const [roles, runs] = await Promise.all([client.query(api.operations.listAgentRoles), client.query(api.operations.listRuns)]);
  const totalCost = runs.reduce((sum, run) => sum + run.totalCostUsd, 0);
  const failed = runs.filter((run) => run.status !== "completed").length;

  return <main className="page"><div className="shell"><nav className="row"><Link className="brand-mark" href="/founder"><span className="brand-sigil">H</span><span>Hermes</span></Link><Link className="button" href="/founder">Player Cards</Link></nav><section className="hero"><p className="eyebrow">Operations control room</p><h1>Run the org.<br />Not the prompts.</h1><p>Every workflow has a durable run, trace tree, cost attribution, alerts, and an operator-owned role definition.</p></section><section className="grid"><article className="card"><p className="eyebrow">Recent runs</p><strong className="metric">{runs.length}</strong><p className="muted">Queryable across readiness workflows</p></article><article className="card"><p className="eyebrow">Trace cost</p><strong className="metric">${totalCost.toFixed(4)}</strong><p className="muted">Summed from persisted step-level estimates</p></article><article className="card"><p className="eyebrow">Failures</p><strong className="metric">{failed}</strong><p className="muted">Exceptions produce an escalation trace instead of a silent restart</p></article></section><section className="card"><div className="row"><div><p className="eyebrow">Trace explorer</p><h2>Latest workflows</h2></div><Link className="button" href="/ops/evals">Evaluation loop →</Link></div>{runs.length ? runs.map((run) => <Link className="rewrite-result" href={`/ops/runs/${run._id}`} key={run._id}><div className="row"><strong>{run.workflow} · {run.teammateSlug || "system"}</strong><span className="badge green">{run.status}</span></div><p>{run.outcome || run.inputSummary}</p><p className="muted">{run.totalTokens} tokens · ${run.totalCostUsd.toFixed(6)} · {run.durationMs} ms · {new Date(run.startedAt).toLocaleString()}</p></Link>) : <p className="muted">No live runs yet. Complete a readiness check to populate the trace explorer.</p>}</section><AgentRoleBuilder initialRoles={roles.map((role) => ({ ...role, _id: String(role._id) }))} /></div></main>;
}
