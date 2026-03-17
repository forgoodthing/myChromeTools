import { describe, expect, it } from "vitest";
import { renderDocument } from "../src/services/render-document";

describe("renderDocument", () => {
  it("renders a step title and screenshot reference", async () => {
    const html = await renderDocument({
      id: "session-1",
      steps: [
        {
          id: "step-1",
          seq: 1,
          page: { url: "https://example.com" },
          action: { type: "click", displayText: "Click Login" },
          timestamp: "2026-03-17T00:00:00.000Z",
          tabId: 1,
          windowId: 1,
          evidence: { afterShot: "shots/step-1.png" },
        },
      ],
    } as never);

    expect(html).toContain("Step 1");
    expect(html).toContain("shots/step-1.png");
  });
});
