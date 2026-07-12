"use client";

import Link from "next/link";
import { useState } from "react";

type TeammateOption = { slug: string; name: string; currentRole: string };
type AssignmentResult = { assignmentId: string; teammateName: string; portalUrl: string; telegramShareUrl: string };
type CreatedTeammate = { teammate: { slug: string; name: string; currentRole: string } };
const NEW_MEMBER_VALUE = "__new_member__";

export function LearningAssignmentForm({ teammates }: { teammates: TeammateOption[] }) {
  const [sourceType, setSourceType] = useState<"youtube" | "markdown">("youtube");
  const [selectedTeammate, setSelectedTeammate] = useState(teammates[0]?.slug ?? NEW_MEMBER_VALUE);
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
      let teammateSlug = String(form.get("teammateSlug") || "");
      let createdTeammate: CreatedTeammate["teammate"] | null = null;
      if (teammateSlug === NEW_MEMBER_VALUE) {
        const memberResponse = await fetch("/api/teammates", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            name: form.get("newMemberName"),
            currentRole: form.get("newMemberRole"),
            personaLean: form.get("newMemberPersonaLean"),
            monthlyPostTarget: form.get("newMemberMonthlyPostTarget"),
            currentSkillFocus: form.get("newMemberSkillFocus"),
            founderNotes: form.get("newMemberFounderNotes"),
          }),
        });
        const memberPayload = await memberResponse.json();
        if (!memberResponse.ok) throw new Error(memberPayload.error || "The teammate could not be created.");
        if (!memberPayload.teammate?.slug) throw new Error("The teammate was created without a usable workspace identifier.");
        createdTeammate = memberPayload.teammate;
        teammateSlug = memberPayload.teammate.slug;
      }
      const response = await fetch("/api/assignments", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          teammateSlug,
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
      if (!response.ok) throw new Error(createdTeammate ? `${createdTeammate.name} was added, but the assignment could not be created: ${payload.error || "try again"}` : payload.error || "Assignment could not be created.");
      setResult(payload);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Assignment could not be created.");
    } finally {
      setSubmitting(false);
    }
  }

  if (result) return <section className="assignment-form assignment-success" aria-live="polite"><div className="success-orbit"><span>✓</span></div><p className="kicker">Loop is live</p><h2>{result.teammateName} has the material.</h2><p>The assignment is now in their pending-learning section. The chat agent uses the saved source transcript and founder rubric—not a generic prompt.</p><div className="assignment-note"><span className="signal-green" /><p>Convex write complete · Chat grounding prepared · Structured Telegram path ready</p></div><div className="form-actions"><button className="quiet-button" type="button" onClick={() => setResult(null)}>Assign another</button><a className="quiet-button" href={result.telegramShareUrl} target="_blank" rel="noreferrer">Send via Telegram</a><Link className="dark-button" href={result.portalUrl}>Open {result.teammateName}&apos;s live portal <span>→</span></Link></div></section>;

  return <form className="assignment-form" onSubmit={submit}>
    <div className="form-heading"><div><p className="kicker">Assignment brief</p><h2>What should TeamOS test?</h2></div><span className="form-step">Live workflow</span></div>
    <label className="field-label">Teammate<select required name="teammateSlug" value={selectedTeammate} onChange={(event) => setSelectedTeammate(event.target.value)}><option value="" disabled>Select a teammate</option>{teammates.map((teammate) => <option key={teammate.slug} value={teammate.slug}>{teammate.name} — {teammate.currentRole}</option>)}<option value={NEW_MEMBER_VALUE}>＋ Add a new teammate…</option></select></label>
    {selectedTeammate === NEW_MEMBER_VALUE && <fieldset className="new-member-fields"><legend><span>New teammate</span><small>They will be ready to receive this assignment immediately.</small></legend><div className="two-fields"><label className="field-label">Full name<input required name="newMemberName" autoComplete="name" placeholder="e.g. Rhea Shah" /></label><label className="field-label">Current role<input required name="newMemberRole" placeholder="e.g. AI Delivery Associate" /></label></div><div className="two-fields"><label className="field-label">Creator persona<select required name="newMemberPersonaLean" defaultValue="technical educator"><option>builder-in-public</option><option>technical educator</option><option>operator/founder</option><option>contrarian analyst</option><option>customer storyteller</option></select></label><label className="field-label">Monthly post target<input required name="newMemberMonthlyPostTarget" type="number" min="0" max="31" defaultValue="8" /></label></div><label className="field-label">Initial growth focus<input required name="newMemberSkillFocus" placeholder="e.g. AI implementation and client handoffs" /></label><label className="field-label">Founder context <small>Optional</small><textarea name="newMemberFounderNotes" placeholder="Anything TeamOS should know before their first loop?" /></label></fieldset>}
    <label className="field-label">Learning material<div className="source-toggle"><button type="button" className={sourceType === "youtube" ? "selected" : ""} onClick={() => setSourceType("youtube")}>YouTube</button><button type="button" className={sourceType === "markdown" ? "selected" : ""} onClick={() => setSourceType("markdown")}>Document</button></div>{sourceType === "youtube" && <small>TeamOS fetches and saves this video&apos;s live transcript when you assign it.</small>}</label>
    <label className="field-label">Title<input required name="title" defaultValue="Claude Code Can Build Anything — applied agent workflows" /></label>
    {sourceType === "youtube" && <label className="field-label">YouTube URL<input required name="sourceUrl" defaultValue="https://youtu.be/cSOpT-vCXck?si=5K3K3YhUlSut1uiz" /></label>}
    {sourceType === "markdown" && <><input type="hidden" name="sourceUrl" value="" /><label className="field-label">Document / transcript<textarea required name="sourceTranscript" placeholder="Paste markdown, a transcript, or document text. TeamOS will ground the chat in this content." /></label></>}
    {sourceType === "youtube" && <input type="hidden" name="sourceTranscript" value="" />}
    <div className="two-fields"><label className="field-label">Expected by<input required name="expectedCompleteBy" type="datetime-local" defaultValue="2026-07-13T18:00" /></label><label className="field-label">Confidence goal<select required name="confidenceGoal" defaultValue="Ready for independent delivery"><option>Can support with human review</option><option>Ready for independent delivery</option></select></label></div>
    <label className="field-label">What should TeamOS test for?<textarea required name="rubricMarkdown" defaultValue={"Ask why planning before execution matters.\nAsk for one client-facing application.\nProbe a failure mode involving permissions or tool output.\nRequire a concrete verification step before deployment."} /></label>
    <div className="assignment-note"><span className="signal-green" /><p>The complete source is saved in Convex. The chat receives the assignment ID, transcript, rubric, and teammate context on every turn.</p></div>
    {error && <p className="form-error">{error}</p>}
    <div className="form-actions"><Link className="quiet-button" href="/founder">Cancel</Link><button className="dark-button" type="submit" disabled={submitting}>{submitting ? "Creating live loop…" : "Assign & deliver live"} <span>→</span></button></div>
  </form>;
}
