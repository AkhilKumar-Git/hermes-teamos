"use client";

import Link from "next/link";
import { useState } from "react";

type TeammateOption = { slug: string; name: string; currentRole: string };
type AssignmentResult = { assignmentId: string; teammateName: string; portalUrl: string; telegramShareUrl: string };

export function LearningAssignmentForm({ teammates }: { teammates: TeammateOption[] }) {
  const [sourceType, setSourceType] = useState<"youtube" | "markdown">("youtube");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AssignmentResult | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setResult(null);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/assignments", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          teammateSlug: form.get("teammateSlug"),
          sourceType,
          sourceUrl: form.get("sourceUrl"),
          title: form.get("title"),
          expectedCompleteBy: form.get("expectedCompleteBy"),
          confidenceGoal: form.get("confidenceGoal"),
          rubricMarkdown: form.get("rubricMarkdown"),
          sourceTranscript: form.get("sourceTranscript"),
        }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Assignment could not be created.");
      setResult(payload);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Assignment could not be created.");
    } finally {
      setSubmitting(false);
    }
  }

  if (result) return <section className="assignment-form assignment-success" aria-live="polite"><div className="success-orbit"><span>✓</span></div><p className="kicker">Loop is live</p><h2>{result.teammateName} has the material.</h2><p>The assignment is now in their pending-learning section. The voice agent is grounded in the actual source and founder rubric—not a generic prompt.</p><div className="assignment-note"><span className="signal-green" /><p>Convex write complete · Voice brief prepared · Structured Telegram path ready</p></div><div className="form-actions"><button className="quiet-button" type="button" onClick={() => setResult(null)}>Assign another</button><a className="quiet-button" href={result.telegramShareUrl} target="_blank" rel="noreferrer">Send via Telegram</a><Link className="dark-button" href={result.portalUrl}>Open {result.teammateName}&apos;s live portal <span>→</span></Link></div></section>;

  return <form className="assignment-form" onSubmit={submit}>
    <div className="form-heading"><div><p className="kicker">Assignment brief</p><h2>What should Hermes test?</h2></div><span className="form-step">Live workflow</span></div>
    <label className="field-label">Teammate<select required name="teammateSlug" defaultValue="ananya"><option value="" disabled>Select a teammate</option>{teammates.map((teammate) => <option key={teammate.slug} value={teammate.slug}>{teammate.name} — {teammate.currentRole}</option>)}</select></label>
    <label className="field-label">Learning material<div className="source-toggle"><button type="button" className={sourceType === "youtube" ? "selected" : ""} onClick={() => setSourceType("youtube")}>YouTube</button><button type="button" className={sourceType === "markdown" ? "selected" : ""} onClick={() => setSourceType("markdown")}>Document</button></div></label>
    <label className="field-label">Title<input required name="title" defaultValue="Claude Code Can Build Anything — applied agent workflows" /></label>
    {sourceType === "youtube" && <label className="field-label">YouTube URL<input required name="sourceUrl" defaultValue="https://youtu.be/cSOpT-vCXck?si=5K3K3YhUlSut1uiz" /></label>}
    {sourceType === "markdown" && <><input type="hidden" name="sourceUrl" value="" /><label className="field-label">Document / transcript<textarea required name="sourceTranscript" placeholder="Paste markdown, a transcript, or document text. Hermes will ground the voice conversation in this content." /></label></>}
    {sourceType === "youtube" && <input type="hidden" name="sourceTranscript" value="" />}
    <div className="two-fields"><label className="field-label">Expected by<input required name="expectedCompleteBy" type="datetime-local" defaultValue="2026-07-13T18:00" /></label><label className="field-label">Confidence goal<select required name="confidenceGoal" defaultValue="Ready for independent delivery"><option>Can support with human review</option><option>Ready for independent delivery</option></select></label></div>
    <label className="field-label">What should Hermes listen for?<textarea required name="rubricMarkdown" defaultValue={"Ask why planning before execution matters.\nAsk for one client-facing application.\nProbe a failure mode involving permissions or tool output.\nRequire a concrete verification step before deployment."} /></label>
    <div className="assignment-note"><span className="signal-green" /><p>The source, rubric, teammate context, and assignment ID will travel into the ElevenLabs conversation and grading workflow.</p></div>
    {error && <p className="form-error">{error}</p>}
    <div className="form-actions"><Link className="quiet-button" href="/founder">Cancel</Link><button className="dark-button" type="submit" disabled={submitting}>{submitting ? "Creating live loop…" : "Assign & deliver live"} <span>→</span></button></div>
  </form>;
}
