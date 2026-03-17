export function buildExportPaths(sessionId: string) {
  return {
    dir: `exports/${sessionId}`,
    htmlPath: `exports/${sessionId}/index.html`,
    pdfPath: `exports/${sessionId}/index.pdf`,
  };
}
