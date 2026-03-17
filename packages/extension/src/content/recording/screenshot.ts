type CaptureFn = () => Promise<string>;

export async function captureScreenshotEvidence(capture: CaptureFn) {
  try {
    const afterShot = await capture();
    return { afterShot };
  } catch {
    return {};
  }
}
