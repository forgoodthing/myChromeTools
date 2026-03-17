export function documentTemplate(body: string) {
  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>Browser Step Recorder Export</title>
    <style>
      body { font-family: Arial, sans-serif; margin: 32px; color: #111827; }
      .step { page-break-inside: avoid; margin-bottom: 28px; }
      img { max-width: 100%; border: 1px solid #d1d5db; border-radius: 12px; }
    </style>
  </head>
  <body>${body}</body>
</html>`;
}
