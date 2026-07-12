"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function EvaluationRunner({ defaultVersion }: { defaultVersion: string }) {
  const [version, setVersion] = useState(defaultVersion);
  const [message, setMessage] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const router = useRouter();

  async function run() {
    setRunning(true);
    setMessage(null);
    try {
      const response = await fetch("/api/management/evals/run", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ version }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Evaluation failed.");
      setMessage(`${result.version}: ${result.passed}/${result.total} passed (${result.passRate}%).`);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Evaluation failed.");
    } finally {
      setRunning(false);
    }
  }

  return <section className="card"><div className="row"><div><p className="eyebrow">Regression runner</p><h2>Replay every captured exception</h2></div><div className="row"><input aria-label="Evaluation version" value={version} onChange={(event) => setVersion(event.target.value)} /><button className="button" onClick={run} disabled={running || !version.trim()}>{running ? "Running…" : "Run eval suite"}</button></div></div>{message && <p className="badge green">{message}</p>}</section>;
}
