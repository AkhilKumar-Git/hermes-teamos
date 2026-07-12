"use client";

import { useState } from "react";

type Role = { _id: string; name: string; mission: string; tools: string[]; guardrails: string[]; isActive: boolean };

export function AgentRoleBuilder({ initialRoles }: { initialRoles: Role[] }) {
  const [roles, setRoles] = useState(initialRoles);
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function createRole(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSubmitting(true);
    setMessage(null);
    try {
      const response = await fetch("/api/management/roles", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: form.get("name"), mission: form.get("mission"), tools: String(form.get("tools") || "").split(",").map((item) => item.trim()).filter(Boolean), guardrails: String(form.get("guardrails") || "").split("\n").map((item) => item.trim()).filter(Boolean) }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not create role.");
      setRoles((current) => [...current, result.role]);
      event.currentTarget.reset();
      setMessage(`${result.role.name} is live and ready for the next matching workflow.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not create role.");
    } finally {
      setSubmitting(false);
    }
  }

  return <div className="grid"><section className="card"><p className="eyebrow">Role builder</p><h2>Create an agent role</h2><p className="muted">Define a job, select the tools it may use, and state the non-negotiable guardrails. No code or deployment required.</p><form onSubmit={createRole}><label>Name<input required name="name" placeholder="e.g. Client Delivery Risk Analyst" /></label><br /><label>Job / mission<textarea required name="mission" placeholder="What outcome does this specialist own?" /></label><br /><label>Allowed tools (comma-separated)<input required name="tools" placeholder="read Player Card, create alert" /></label><br /><label>Guardrails (one per line)<textarea required name="guardrails" placeholder="Never invent evidence&#10;Escalate client-impacting risk" /></label><br /><button className="button" disabled={submitting}>{submitting ? "Creating…" : "Create live role"}</button></form>{message && <p className="badge green">{message}</p>}</section><section className="card"><p className="eyebrow">Live organization</p><h2>{roles.length} active roles</h2>{roles.map((role) => <article key={role._id} className="rewrite-result"><div className="row"><strong>{role.name}</strong><span className="badge green">{role.isActive ? "Active" : "Paused"}</span></div><p>{role.mission}</p><p className="muted">Tools: {role.tools.join(" · ")}</p><p className="muted">Guardrails: {role.guardrails.join(" · ")}</p></article>)}</section></div>;
}
