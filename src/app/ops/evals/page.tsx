import Link from "next/link";
import { api, convexClient } from "@/lib/convex";

export const dynamic = "force-dynamic";

export default async function EvaluationsPage() {
  const cases = await convexClient().query(api.operations.listEvaluationCases);
  return <main className="page"><div className="shell"><Link className="button" href="/ops">← Operations</Link><section className="hero"><p className="eyebrow">Closed-loop evaluation set</p><h1>Every exception<br />teaches the system.</h1><p>Readiness exceptions are captured as durable cases, versioned alongside the agents and prompts that produced them.</p></section><section className="card"><p className="eyebrow">Captured evaluation cases</p><h2>{cases.length} cases</h2>{cases.length ? cases.map((item) => <article className="rewrite-result" key={item._id}><div className="row"><strong>{item.title}</strong><span className="badge red">{item.source}</span></div><p><strong>Expected:</strong> {item.expected}</p><p className="muted">Tags: {item.tags.join(" · ")} · {new Date(item.createdAt).toLocaleString()}</p><details><summary>Captured input</summary><pre>{item.input}</pre></details></article>) : <p className="muted">No exceptions have been captured yet. A low-confidence readiness workflow will automatically add one here.</p>}</section></div></main>;
}
