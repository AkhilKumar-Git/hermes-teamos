export const DEFAULT_ELEVENLABS_VOICE_ID = "JBFqnCBsd6RMkjVDRZzb";

export function buildElevenLabsTtsRequest(text: string, apiKey: string, voiceId = DEFAULT_ELEVENLABS_VOICE_ID) {
  return {
    url: `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`,
    init: {
      method: "POST",
      headers: { "content-type": "application/json", "xi-api-key": apiKey, accept: "audio/mpeg" },
      body: JSON.stringify({ text: text.slice(0, 2500), model_id: "eleven_multilingual_v2", voice_settings: { stability: 0.45, similarity_boost: 0.75 } }),
      cache: "no-store" as const,
    },
  };
}

export function buildElevenLabsSttForm(file: File) {
  const form = new FormData();
  form.append("file", file, file.name || "answer.webm");
  form.append("model_id", "scribe_v2");
  form.append("language_code", "en");
  form.append("tag_audio_events", "false");
  return form;
}

export function parseElevenLabsTranscript(payload: unknown) {
  if (!payload || typeof payload !== "object") return "";
  const text = (payload as { text?: unknown }).text;
  return typeof text === "string" ? text.trim() : "";
}
