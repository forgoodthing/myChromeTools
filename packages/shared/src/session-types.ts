export const STEP_ACTION_TYPES = [
  "click",
  "input",
  "scroll",
  "navigate",
  "open-tab",
  "switch-tab",
  "download",
  "note",
] as const;

export type StepActionType = (typeof STEP_ACTION_TYPES)[number];

export type StepRecord = {
  id: string;
  sessionId: string;
  seq: number;
  tabId: number;
  windowId: number;
  frameId?: number;
  page: {
    url: string;
    title?: string;
  };
  action: {
    type: StepActionType;
    rawValue?: string;
    displayText?: string;
  };
  target?: {
    selectorCandidates: string[];
    text?: string;
    bbox?: { x: number; y: number; width: number; height: number };
  };
  evidence?: {
    beforeShot?: string;
    afterShot?: string;
    highlight?: { x: number; y: number; width: number; height: number };
  };
  note?: string;
  timestamp: string;
  artifacts?: {
    markdownBlock?: string;
    scriptHint?: string;
  };
};

export type TrackRecord = {
  id: string;
  sessionId: string;
  tabId: number;
  windowId: number;
  openerTrackId?: string;
  createdFromStepId?: string;
  initialUrl: string;
  title?: string;
};

export type SessionRecord = {
  id: string;
  status: "idle" | "recording" | "paused" | "stopped" | "exporting";
  startedAt: string;
  endedAt?: string;
  browser: "chromium";
  tracks: TrackRecord[];
  steps: StepRecord[];
  downloads: Array<{
    id: string;
    stepId?: string;
    filename?: string;
    createdAt: string;
  }>;
  notes: Array<{
    id: string;
    stepId?: string;
    body: string;
    createdAt: string;
  }>;
  artifacts: {
    exportDir?: string;
  };
};

export function createEmptySession(id: string): SessionRecord {
  return {
    id,
    status: "idle",
    startedAt: new Date(0).toISOString(),
    browser: "chromium",
    tracks: [],
    steps: [],
    downloads: [],
    notes: [],
    artifacts: {},
  };
}

export function isStepActionType(value: string): value is StepActionType {
  return STEP_ACTION_TYPES.includes(value as StepActionType);
}
