export async function renderPdf(htmlPath: string) {
  return htmlPath.replace(/\.html$/, ".pdf");
}
