const recordingMimeTypes = [
  "audio/webm;codecs=opus",
  "audio/mp4",
  "audio/webm",
  "audio/ogg;codecs=opus",
];

export function selectRecordingMimeType(isSupported: (type: string) => boolean) {
  return recordingMimeTypes.find(isSupported) || "";
}
