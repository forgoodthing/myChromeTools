export type RecorderMessage =
  | { type: "recording/start" }
  | { type: "recording/pause" }
  | { type: "recording/stop" }
  | { type: "recording/add-note"; payload: { body: string } };
