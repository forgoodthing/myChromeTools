import { createEmptySession, type SessionRecord, type StepRecord } from "@recorder/shared";

type StartArgs = {
  sessionId: string;
  tabId: number;
  windowId: number;
  url: string;
};

type AppendArgs = Omit<StepRecord, "id" | "sessionId" | "seq">;

export function createSessionStore() {
  let session: SessionRecord | null = null;
  let stepSeq = 0;

  return {
    start(args: StartArgs) {
      session = createEmptySession(args.sessionId);
      session.status = "recording";
      session.startedAt = new Date().toISOString();
      session.tracks.push({
        id: `track-${args.tabId}`,
        sessionId: args.sessionId,
        tabId: args.tabId,
        windowId: args.windowId,
        initialUrl: args.url,
      });
    },

    appendStep(args: AppendArgs) {
      if (!session) {
        throw new Error("No active session");
      }

      stepSeq += 1;

      const step: StepRecord = {
        id: `step-${stepSeq}`,
        sessionId: session.id,
        seq: stepSeq,
        ...args,
      };

      session.steps.push(step);

      return step.id;
    },

    appendTransitionStepForNewTab(args: {
      openerTabId: number;
      newTabId: number;
      windowId: number;
      url: string;
    }) {
      if (!session) {
        throw new Error("No active session");
      }

      const openerTrack = session.tracks.find((track) => track.tabId === args.openerTabId);

      const stepId = this.appendStep({
        tabId: args.openerTabId,
        windowId: args.windowId,
        page: { url: args.url },
        action: { type: "open-tab", displayText: "Open new tab" },
        timestamp: new Date().toISOString(),
      });

      session.tracks.push({
        id: `track-${args.newTabId}`,
        sessionId: session.id,
        tabId: args.newTabId,
        windowId: args.windowId,
        openerTrackId: openerTrack?.id,
        createdFromStepId: stepId,
        initialUrl: args.url,
      });

      return stepId;
    },

    getSession() {
      return session;
    },
  };
}
