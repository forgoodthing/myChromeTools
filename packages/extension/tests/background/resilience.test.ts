import { describe, expect, it, vi } from "vitest";
import { createBackgroundController } from "../../src/background/index";
import { captureScreenshotEvidence } from "../../src/content/recording/screenshot";
import { getRestrictedPageWarning } from "../../src/content/restricted-pages";

describe("recorder resilience", () => {
  it("returns export_failed without discarding the session when helper export fails", async () => {
    const controller = createBackgroundController({
      exportSession: vi.fn().mockRejectedValue(new Error("helper unavailable")),
    });

    controller.startRecording({
      tabId: 1,
      windowId: 1,
      url: "https://example.com",
    });

    const result = await controller.stopRecording();

    expect(result).toMatchObject({
      status: "export_failed",
      session: {
        status: "stopped",
      },
    });
  });

  it("preserves the step when screenshot capture fails", async () => {
    const evidence = await captureScreenshotEvidence(async () => {
      throw new Error("capture failed");
    });

    expect(evidence).toEqual({});
  });

  it("returns a warning for restricted pages", () => {
    expect(getRestrictedPageWarning("chrome://settings")).toContain("restricted");
  });
});
