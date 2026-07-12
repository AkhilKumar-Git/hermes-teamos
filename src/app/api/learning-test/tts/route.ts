import { NextRequest, NextResponse } from "next/server";
import { buildElevenLabsTtsRequest } from "@/lib/voiceProviders";

export async function POST(req: NextRequest) {
  const { text } = await req.json().catch(() => ({ text: "" }));
  if (!String(text || "").trim()) return NextResponse.json({ error: "missing_text" }, { status: 400 });
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "browser_tts_fallback" }, { status: 503 });
  const request = buildElevenLabsTtsRequest(String(text), apiKey, process.env.ELEVENLABS_VOICE_ID);
  const response = await fetch(request.url, { ...request.init, signal: AbortSignal.timeout(20_000) });
  if (!response.ok) return NextResponse.json({ error: `ElevenLabs TTS failed (${response.status}); browser speech remains available.` }, { status: 502 });
  return new NextResponse(await response.arrayBuffer(), { headers: { "content-type": "audio/mpeg", "cache-control": "no-store" } });
}
