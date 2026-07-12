"use client";

import { useState } from "react";

type Score = { before: number; after: number };
type RewriteResult = { rewritten: string; beforeScore: number; afterScore: number; delta: number; notes: string[]; analysis: Record<string, Score>; suggestedImageConcept: string };
type HistoryItem = { _id: string; draft: string; rewritten: string; beforeScore: number; afterScore: number; createdAt: string; status?: string; publishedUrl?: string; verificationStatus?: string; verificationEvidence?: string; analysisJson?: string };

const labels: Record<string, string> = { hook: "Hook", specificity: "Specificity", clarity: "Clarity", credibility: "Credibility", cta: "CTA", voiceMatch: "Voice match" };

export function ContentRewriteForm({ personaLean, teammateSlug, initialHistory }: { personaLean: string; teammateSlug: string; initialHistory: HistoryItem[] }) {
  const [draft, setDraft] = useState("");
  const [result, setResult] = useState<RewriteResult | null>(null);
  const [history, setHistory] = useState(initialHistory);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);

  async function analyze(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!draft.trim()) return;
    setLoading(true); setError(null); setMessage(null);
    try {
      const response = await fetch("/api/demo/rewrite", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ draft, personaLean }) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Rewrite could not be completed.");
      setResult(payload);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Rewrite could not be completed."); }
    finally { setLoading(false); }
  }

  async function saveRewrite() {
    if (!result) return; setSaving(true); setError(null);
    try {
      const response = await fetch("/api/rewrites/save", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ teammateSlug, draft, ...result }) });
      const payload = await response.json(); if (!response.ok) throw new Error(payload.error || "Save failed.");
      setHistory((items) => [{ _id: payload.rewriteId, draft, rewritten: result.rewritten, beforeScore: result.beforeScore, afterScore: result.afterScore, createdAt: new Date().toISOString(), status: "rewritten", verificationStatus: "not_submitted", analysisJson: JSON.stringify(result.analysis) }, ...items]);
      setMessage("Rewrite saved. Publish it on LinkedIn, then submit the live URL below for verification.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Save failed."); }
    finally { setSaving(false); }
  }

  async function verifyPublication(event: React.FormEvent<HTMLFormElement>, rewriteId: string) {
    event.preventDefault(); const form = new FormData(event.currentTarget); setVerifyingId(rewriteId); setError(null);
    try {
      const response = await fetch("/api/rewrites/publish", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ rewriteId, publishedUrl: form.get("publishedUrl") }) });
      const payload = await response.json(); if (!response.ok) throw new Error(payload.error || payload.evidence || "Verification failed.");
      setHistory((items) => items.map((item) => item._id === rewriteId ? { ...item, status: "published", publishedUrl: String(form.get("publishedUrl")), verificationStatus: "verified", verificationEvidence: payload.evidence } : item));
      setMessage("Publication verified from the live LinkedIn URL. Cadence and Player Card updated.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Verification failed."); }
    finally { setVerifyingId(null); }
  }

  return <div className="publish-workspace"><form className="rewrite-composer" onSubmit={analyze}><div className="composer-heading"><div><p className="kicker">Draft studio</p><h3>Turn the thought into proof.</h3></div><span>{draft.length} chars</span></div><textarea value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Start with the real moment, result, mistake, or lesson. TeamOS will sharpen—not sterilize—your voice." /><button className="lime-button" type="submit" disabled={loading || !draft.trim()}>{loading ? "Analyzing voice & structure…" : "Analyze & rewrite"} <span>→</span></button></form>
    {error && <p className="form-error">{error}</p>}{message && <p className="publish-message">{message}</p>}
    {result && <section className="rewrite-result rewrite-analysis" aria-live="polite"><div className="analysis-head"><div><p className="kicker">Distribution-readiness analysis</p><h3>{result.beforeScore} → {result.afterScore}</h3></div><span className="delta-pill">+{result.delta}</span></div><div className="score-grid">{Object.entries(result.analysis).map(([key, score]) => <div key={key}><span>{labels[key] || key}</span><strong>{score.after}</strong><small>{score.before} before</small><i><b style={{ width: `${score.after}%` }} /></i></div>)}</div><div className="rewrite-copy"><span>Sharper version</span><p>{result.rewritten}</p></div><div className="rewrite-rationale"><div><span>What changed</span><ul>{result.notes.map((note) => <li key={note}>{note}</li>)}</ul></div><div><span>Image direction</span><p>{result.suggestedImageConcept}</p></div></div><div className="rewrite-actions"><button className="quiet-button" type="button" onClick={() => navigator.clipboard.writeText(result.rewritten)}>Copy rewrite</button><button className="lime-button" type="button" onClick={saveRewrite} disabled={saving}>{saving ? "Saving…" : "Save approved rewrite"} <span>✓</span></button></div></section>}
    <section className="rewrite-history"><div className="history-heading"><div><p className="kicker">Rewrite history</p><h3>{history.length ? `${history.length} saved versions` : "No saved rewrites yet"}</h3></div><span>LinkedIn proof loop</span></div>{history.map((item) => <article className="history-card" key={item._id}><div className="history-meta"><span>{new Date(item.createdAt).toLocaleDateString()}</span><strong>{item.afterScore <= 10 ? item.afterScore * 10 : item.afterScore}/100</strong><em className={item.verificationStatus === "verified" ? "verified" : "pending"}>{item.verificationStatus === "verified" ? "Published · verified" : "Awaiting publication"}</em></div><p>{item.rewritten}</p>{item.verificationStatus === "verified" ? <div className="verified-proof"><span>✓ Linkup verified</span><a href={item.publishedUrl} target="_blank" rel="noreferrer">Open LinkedIn article ↗</a><small>{item.verificationEvidence}</small></div> : <form className="publish-proof-form" onSubmit={(event) => verifyPublication(event, item._id)}><label>Published it? Paste the public LinkedIn URL<input required name="publishedUrl" type="url" placeholder="https://www.linkedin.com/posts/..." /></label><button className="dark-button" disabled={verifyingId === item._id}>{verifyingId === item._id ? "Checking Linkup…" : "Verify publication"}</button></form>}</article>)}</section>
  </div>;
}
