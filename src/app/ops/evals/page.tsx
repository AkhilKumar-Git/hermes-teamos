import Link from "next/link";
import { api, convexClient } from "@/lib/convex";
import { EvaluationRunner } from "@/components/EvaluationRunner";
import { summarizeEvaluationVersions } from "@/lib/operations";

export const dynamic = "force-dynamic";

export default async function EvaluationsPage() {
  const client = convexClient();
  const [cases, results] = await Promise.all([client.query(api.operations.listEvaluationCases), client.query(api.operations.listEvaluationResults)]);
  const trend = summarizeEvaluationVersions(results);
  return <main className="page"><div className="shell"><Link className="button" href="/ops">← Operations</Link><section className="hero"><p className="eyebrow">Closed-loop evaluation set</p><h1>Every exception<br />teaches the system.</h1><p>Readiness exceptions are captured as durable cases, versioned alongside the agents and prompts that produced them.</p></section><EvaluationRunner defaultVersion={process.env.EVAL_VERSION || "readiness-v2"} /><section className="card"><p className="eyebrow">Version trend</p><h2>Quality across prompt and agent versions</h2>{trend.length ? <div className="grid">{trend.map((item) => <article className="rewrite-result" key={item.version}><strong className="metric">{item.passRate}%</strong><p>{item.version}</p><p className="muted">{item.passed}/{item.total} cases passed</p></article>)}</div> : <p className="muted">Run the suite to establish the first version baseline.</p>}</section><section className="card"><p className="eyebrow">Captured evaluation cases</p><h2>{cases.length} cases</h2>{cases.length ? cases.map((item) => <article className="rewrite-result" key={item._id}><div className="row"><strong>{item.title}</strong><span className="badge red">{item.source}</span></div><p><strong>Expected:</strong> {item.expected}</p><p className="muted">Tags: {item.tags.join(" · ")} · {new Date(item.createdAt).toLocaleString()}</p>{item.originatingRunId && <Link href={`/ops/runs/${item.originatingRunId}`}>Open originating production trace →</Link>}<details><summary>Captured input</summary><pre>{item.input}</pre></details></article>) : <p className="muted">No exceptions have been captured yet. A low-confidence readiness workflow will automatically add one here.</p>}</section></div></main>;
}
