import { describe, expect, it } from "vitest";
import { selectRecordingMimeType } from "./voiceInput";

describe("selectRecordingMimeType", () => {
  it("prefers a browser-supported compressed recording format", () => {
    const supported = new Set(["audio/webm;codecs=opus", "audio/webm"]);
    expect(selectRecordingMimeType((type) => supported.has(type))).toBe("audio/webm;codecs=opus");
  });

  it("lets MediaRecorder choose its native format when no candidate is reported", () => {
    expect(selectRecordingMimeType(() => false)).toBe("");
  });
});
