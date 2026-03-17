import { describe, expect, it } from "vitest";
import { buildExportPaths } from "../src/services/export-session";

describe("buildExportPaths", () => {
  it("creates deterministic export file paths", () => {
    const paths = buildExportPaths("session-1");

    expect(paths.htmlPath).toContain("session-1");
    expect(paths.pdfPath).toContain("session-1");
  });
});
