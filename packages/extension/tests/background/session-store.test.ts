import { describe, expect, it } from "vitest";
import { createSessionStore } from "../../src/background/session-store";

describe("session-store", () => {
  it("starts a session and appends steps with a global sequence", () => {
    const store = createSessionStore();

    store.start({
      sessionId: "s1",
      tabId: 1,
      windowId: 1,
      url: "https://example.com",
    });

    store.appendStep({
      tabId: 1,
      windowId: 1,
      page: { url: "https://example.com" },
      action: { type: "click", displayText: "Click Login" },
      timestamp: "2026-03-17T00:00:00.000Z",
    });

    expect(store.getSession()?.steps[0]?.seq).toBe(1);
  });

  it("creates a linked track for a new tab", () => {
    const store = createSessionStore();

    store.start({
      sessionId: "s1",
      tabId: 1,
      windowId: 1,
      url: "https://example.com",
    });

    const stepId = store.appendTransitionStepForNewTab({
      openerTabId: 1,
      newTabId: 2,
      windowId: 1,
      url: "https://example.com/details",
    });

    expect(stepId).toBeTruthy();
    expect(store.getSession()?.tracks).toHaveLength(2);
  });
});
