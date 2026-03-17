import type { SessionRecord } from "./session-types";

export type ExportRequest = SessionRecord;

export type ExportResponse = {
  dir: string;
  htmlPath: string;
  pdfPath: string;
};
