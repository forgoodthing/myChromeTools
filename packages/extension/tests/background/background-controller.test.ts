import { describe, expect, it, vi } from "vitest";
import { createBackgroundController } from "../../src/background/index";

describe("background controller", () => {
  it("exports the session through the helper client on stop", async () => {
    const exportSession = vi.fn().mockResolvedValue({
      htmlPath: "exports/run/index.html",
      pdfPath: "exports/run/index.pdf",
    });

    const controller = createBackgroundController({ exportSession });

    controller.startRecording({
      tabId: 1,
      windowId: 1,
      url: "https://example.com",
    });

    await controller.stopRecording();

    expect(exportSession).toHaveBeenCalledTimes(1);
  });
});
