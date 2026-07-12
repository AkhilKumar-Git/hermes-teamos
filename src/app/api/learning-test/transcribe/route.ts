import { NextRequest, NextResponse } from "next/server";
import OpenAI, { toFile } from "openai";
import { buildElevenLabsSttForm, parseElevenLabsTranscript } from "@/lib/voiceProviders";

const maxRecordingBytes = 15 * 1024 * 1024;

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const recording = form.get("audio");
    if (!(recording instanceof File) || recording.size === 0) return NextResponse.json({ error: "No voice recording was received." }, { status: 400 });
    if (recording.size > maxRecordingBytes) return NextResponse.json({ error: "Voice recording is too large." }, { status: 413 });

    let text = "";
    let provider = "";
    const elevenLabsKey = process.env.ELEVENLABS_API_KEY;
    if (elevenLabsKey) {
      const response = await fetch("https://api.elevenlabs.io/v1/speech-to-text", { method: "POST", headers: { "xi-api-key": elevenLabsKey }, body: buildElevenLabsSttForm(recording), signal: AbortSignal.timeout(30_000), cache: "no-store" });
      if (response.ok) { text = parseElevenLabsTranscript(await response.json()); provider = "elevenlabs"; }
      else if (!process.env.OPENAI_API_KEY) return NextResponse.json({ error: `ElevenLabs transcription failed (${response.status}). Type your answer instead.` }, { status: 502 });
    }
    if (!text && process.env.OPENAI_API_KEY) {
      const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY, timeout: 30_000, maxRetries: 1 });
      const audio = await toFile(Buffer.from(await recording.arrayBuffer()), recording.name || "answer.webm", { type: recording.type || "audio/webm" });
      const transcription = await client.audio.transcriptions.create({ file: audio, model: process.env.OPENAI_TRANSCRIPTION_MODEL || "gpt-4o-mini-transcribe", language: "en" });
      text = transcription.text.trim();
      provider = "openai";
    }
    if (!elevenLabsKey && !process.env.OPENAI_API_KEY) return NextResponse.json({ error: "Voice transcription is not configured. Type your answer instead." }, { status: 503 });
    if (!text) return NextResponse.json({ error: "No speech was detected. Please try again." }, { status: 422 });
    return NextResponse.json({ text, provider });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Voice transcription failed." }, { status: 502 });
  }
}
