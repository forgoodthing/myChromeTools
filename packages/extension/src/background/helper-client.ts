export async function exportSession(session: unknown) {
  const response = await fetch("http://127.0.0.1:4317/exports", {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify(session),
  });

  if (!response.ok) {
    throw new Error(`Helper export failed: ${response.status}`);
  }

  return response.json();
}
