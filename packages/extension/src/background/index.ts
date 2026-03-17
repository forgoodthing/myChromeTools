import { createSessionStore } from "./session-store";

type ExportSession = (session: unknown) => Promise<unknown>;

export function createBackgroundController(deps: {
  exportSession: ExportSession;
}) {
  const store = createSessionStore();

  return {
    startRecording(args: { tabId: number; windowId: number; url: string }) {
      store.start({
        sessionId: crypto.randomUUID(),
        ...args,
      });
    },

    pauseRecording() {
      const session = store.getSession();
      if (session) {
        session.status = "paused";
      }
    },

    addNote(body: string) {
      store.appendStep({
        tabId: -1,
        windowId: -1,
        page: { url: "" },
        action: { type: "note", displayText: "Manual note" },
        note: body,
        timestamp: new Date().toISOString(),
      });
    },

    async stopRecording() {
      const session = store.getSession();
      if (!session) {
        return null;
      }

      session.status = "stopped";
      session.endedAt = new Date().toISOString();

      try {
        return await deps.exportSession(session);
      } catch {
        return {
          status: "export_failed",
          session,
        };
      }
    },
  };
}
