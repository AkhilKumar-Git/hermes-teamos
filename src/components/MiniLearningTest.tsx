"use client";

import { useRef, useState } from "react";
import { selectRecordingMimeType } from "@/lib/voiceInput";

type Message = { role: "assistant" | "user"; content: string };
export function MiniLearningTest({ teammateSlug, assignmentId, assignmentTitle }: { teammateSlug: string; assignmentId: string; assignmentTitle: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [answer, setAnswer] = useState("");
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [complete, setComplete] = useState<{ summary: string; next: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  async function speak(text: string) {
    try { const response = await fetch("/api/learning-test/tts", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text }) }); if (!response.ok) throw new Error("provider unavailable"); const audio = new Audio(URL.createObjectURL(await response.blob())); await audio.play(); }
    catch { if ("speechSynthesis" in window) { window.speechSynthesis.cancel(); const utterance = new SpeechSynthesisUtterance(text); utterance.lang = "en-IN"; window.speechSynthesis.speak(utterance); } }
  }

  async function next(nextMessages: Message[]) {
    setLoading(true); setError(null);
    try {
      const response = await fetch("/api/learning-test/turn", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ teammateSlug, assignmentId, messages: nextMessages }) });
      const payload = await response.json(); if (!response.ok) throw new Error(payload.error || "The test could not continue.");
      if (payload.done) { setComplete({ summary: payload.grade.summary, next: payload.grade.recommended_next_step }); return; }
      const updated = [...nextMessages, { role: "assistant" as const, content: payload.question }]; setMessages(updated); await speak(payload.question);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "The test could not continue."); }
    finally { setLoading(false); }
  }

  async function start() { setStarted(true); await next([]); }
  async function submit(event: React.FormEvent) { event.preventDefault(); if (!answer.trim()) return; const updated = [...messages, { role: "user" as const, content: answer.trim() }]; setMessages(updated); setAnswer(""); await next(updated); }
  async function listen() {
    if (recorderRef.current?.state === "recording") { recorderRef.current.stop(); return; }
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") { setError("Voice recording is not supported in this browser. Type your answer instead."); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = selectRecordingMimeType((type) => MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      const chunks: Blob[] = [];
      streamRef.current = stream; recorderRef.current = recorder;
      recorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
      recorder.onstop = async () => {
        setListening(false); stream.getTracks().forEach((track) => track.stop()); streamRef.current = null; recorderRef.current = null;
        try {
          const audio = new Blob(chunks, { type: recorder.mimeType || mimeType || "audio/webm" });
          const form = new FormData(); form.append("audio", audio, audio.type.includes("mp4") ? "answer.m4a" : "answer.webm");
          const response = await fetch("/api/learning-test/transcribe", { method: "POST", body: form });
          const payload = await response.json(); if (!response.ok) throw new Error(payload.error || "Voice transcription failed.");
          setAnswer(payload.text);
        } catch (cause) { setError(cause instanceof Error ? cause.message : "Voice transcription failed. Type your answer instead."); }
      };
      recorder.onerror = () => { setListening(false); stream.getTracks().forEach((track) => track.stop()); setError("Recording failed. Check microphone permission and try again."); };
      recorder.start(); setListening(true);
    } catch (cause) {
      streamRef.current?.getTracks().forEach((track) => track.stop()); setListening(false);
      const denied = cause instanceof DOMException && cause.name === "NotAllowedError";
      setError(denied ? "Microphone access was blocked. Allow it in your browser settings and try again." : "Microphone could not be opened. Check that no other app is using it.");
    }
  }

  if (!started) return <div className="mini-test-launch"><span className="mini-test-icon">↗</span><div><p className="kicker">Reliable fallback</p><h3>Take the grounded test here</h3><p>If the full voice agent is unavailable, this mini test still uses the assigned source and founder rubric. Questions come from OpenAI; answers work by text or browser speech-to-text.</p></div><button className="lime-button" onClick={start}>Start test <span>→</span></button></div>;
  return <div className="mini-chat"><div className="mini-chat-head"><div><p className="kicker">Mini readiness test</p><h3>{assignmentTitle}</h3></div><span>{complete ? "Complete" : `${messages.filter((message) => message.role === "user").length}/4 answered`}</span></div><div className="chat-thread">{messages.map((message, index) => <div className={`chat-bubble ${message.role}`} key={`${message.role}-${index}`}><span>{message.role === "assistant" ? "TeamOS" : "You"}</span><p>{message.content}</p></div>)}{loading && <div className="chat-bubble assistant"><span>TeamOS</span><p>Thinking against your assigned material…</p></div>}</div>{complete ? <div className="mini-test-complete"><span>✓ Player Card updated</span><h4>{complete.summary}</h4><p>{complete.next}</p></div> : <form className="chat-answer" onSubmit={submit}><textarea value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder="Type your answer, or use the microphone…" /><div><button className="voice-input" type="button" onClick={listen}>{listening ? "■ Stop & transcribe" : "◉ Voice input"}</button><button className="lime-button" disabled={loading || !answer.trim()}>Send answer <span>→</span></button></div></form>}{error && <p className="form-error">{error}</p>}</div>;
}
