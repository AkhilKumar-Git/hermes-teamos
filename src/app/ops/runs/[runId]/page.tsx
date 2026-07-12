import Link from "next/link";
import { notFound } from "next/navigation";
import type { Id } from "../../../../../convex/_generated/dataModel";
import { api, convexClient } from "@/lib/convex";

export const dynamic = "force-dynamic";

export default async function RunTracePage({ params }: { params: Promise<{ runId: string }> }) {
  const { runId } = await params;
  const { run, steps, alerts } = await convexClient().query(api.operations.getRun, { runId: runId as Id<"agentRuns"> });
  if (!run) notFound();
  const root = steps.find((step) => !step.parentStepId);
  const children = steps.filter((step) => step.parentStepId === root?._id);
  return <main className="page"><div className="shell"><Link className="button" href="/ops">← Operations</Link><section className="hero"><p className="eyebrow">Run trace</p><h1>{run.workflow} / {run.teammateSlug || "system"}</h1><p>{run.outcome}</p><p>{run.totalTokens} tokens · ${run.totalCostUsd.toFixed(6)} · {run.durationMs} ms</p></section><section className="card"><p className="eyebrow">Manager plan</p><pre>{run.managerPlan}</pre></section><section className="card"><p className="eyebrow">Trace tree</p>{root && <TraceStep step={root} depth={0} />}{children.map((step) => <TraceStep key={step._id} step={step} depth={1} />)}</section>{alerts.length > 0 && <section className="card"><p className="eyebrow">Alerts fired</p>{alerts.map((alert) => <p className="badge red" key={alert._id}>{alert.severity}: {alert.message}</p>)}</section>}</div></main>;
}

function TraceStep({ step, depth }: { step: { agentRole: string; title: string; input: string; output: string; tokens: number; costUsd: number; durationMs: number }; depth: number }) {
  return <article className="rewrite-result" style={{ marginLeft: depth * 28 }}><div className="row"><strong>{depth ? "↳ " : ""}{step.agentRole}</strong><span className="badge">{step.title}</span></div><p className="muted">{step.tokens} tokens · ${step.costUsd.toFixed(6)} · {step.durationMs} ms</p><details><summary>Input and output</summary><p><strong>Input:</strong> {step.input}</p><pre>{step.output}</pre></details></article>;
}
