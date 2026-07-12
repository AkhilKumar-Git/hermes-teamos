import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { text } = await req.json().catch(() => ({ text: "" }));
  if (!String(text || "").trim()) return NextResponse.json({ error: "missing_text" }, { status: 400 });
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const voiceId = process.env.ELEVENLABS_VOICE_ID;
  if (!apiKey || !voiceId) return NextResponse.json({ error: "ElevenLabs TTS is not configured. Text mode remains available." }, { status: 503 });
  const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, { method: "POST", headers: { "content-type": "application/json", "xi-api-key": apiKey, accept: "audio/mpeg" }, body: JSON.stringify({ text: String(text).slice(0, 2500), model_id: "eleven_multilingual_v2", voice_settings: { stability: 0.45, similarity_boost: 0.75 } }) });
  if (!response.ok) return NextResponse.json({ error: `ElevenLabs TTS failed (${response.status}).` }, { status: 502 });
  return new NextResponse(await response.arrayBuffer(), { headers: { "content-type": "audio/mpeg", "cache-control": "no-store" } });
}
