import { describe, expect, it } from "vitest";
import { buildElevenLabsSttForm, buildElevenLabsTtsRequest, parseElevenLabsTranscript } from "./voiceProviders";

describe("ElevenLabs voice provider contracts", () => {
  it("builds TTS against the current convert endpoint with a safe default voice", () => {
    const request = buildElevenLabsTtsRequest("Hello team", "key");
    expect(request.url).toContain("/v1/text-to-speech/");
    expect(request.url).toContain("output_format=mp3_44100_128");
    expect(request.init.headers).toMatchObject({ "xi-api-key": "key" });
  });

  it("builds Scribe v2 multipart input and parses a transcript", () => {
    const file = new File(["audio"], "answer.webm", { type: "audio/webm" });
    const form = buildElevenLabsSttForm(file);
    expect(form.get("model_id")).toBe("scribe_v2");
    expect(form.get("file")).toMatchObject({ name: "answer.webm", type: "audio/webm", size: 5 });
    expect(parseElevenLabsTranscript({ text: "  ready to ship  " })).toBe("ready to ship");
  });
});
