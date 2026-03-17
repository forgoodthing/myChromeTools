# Browser Step Recorder Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Chromium browser extension plus local helper service that records user actions across tabs and exports HTML/PDF step documentation with screenshots and annotations.

**Architecture:** Use a small workspace with three packages: `packages/shared` for contracts and session types, `packages/extension` for the MV3 extension and in-page recorder UI, and `packages/helper` for localhost export rendering. The extension owns capture and session state; the helper owns annotation, HTML generation, and PDF rendering.

**Tech Stack:** TypeScript, npm workspaces, Vite, Chrome Extension Manifest V3, Vitest, Playwright, Fastify, Sharp, Puppeteer or Playwright PDF rendering.

---

## File Structure

### Workspace Root

- Create: `package.json`
- Create: `package-lock.json`
- Create: `tsconfig.base.json`
- Create: `.gitignore`
- Create: `README.md`

Responsibilities:

- Define npm workspaces.
- Hold shared TypeScript base config.
- Document local development.

### Shared Package

- Create: `packages/shared/package.json`
- Create: `packages/shared/tsconfig.json`
- Create: `packages/shared/src/index.ts`
- Create: `packages/shared/src/session-types.ts`
- Create: `packages/shared/src/messages.ts`
- Create: `packages/shared/src/export-contract.ts`
- Create: `packages/shared/tests/session-types.test.ts`

Responsibilities:

- Export `SessionRecord`, `TrackRecord`, `StepRecord`, message contracts, and helper API payloads.
- Stay free of browser and server runtime dependencies.

### Extension Package

- Create: `packages/extension/package.json`
- Create: `packages/extension/tsconfig.json`
- Create: `packages/extension/vite.config.ts`
- Create: `packages/extension/manifest.config.ts`
- Create: `packages/extension/src/background/index.ts`
- Create: `packages/extension/src/background/session-store.ts`
- Create: `packages/extension/src/background/downloads.ts`
- Create: `packages/extension/src/background/helper-client.ts`
- Create: `packages/extension/src/content/index.ts`
- Create: `packages/extension/src/content/overlay/toolbar.ts`
- Create: `packages/extension/src/content/overlay/toolbar.css`
- Create: `packages/extension/src/content/overlay/highlight.ts`
- Create: `packages/extension/src/content/recording/dom-recorder.ts`
- Create: `packages/extension/src/content/recording/input-merge.ts`
- Create: `packages/extension/src/content/recording/selector-candidates.ts`
- Create: `packages/extension/src/content/recording/screenshot.ts`
- Create: `packages/extension/src/content/recording/page-context.ts`
- Create: `packages/extension/src/options/index.html`
- Create: `packages/extension/src/options/main.ts`
- Create: `packages/extension/tests/background/session-store.test.ts`
- Create: `packages/extension/tests/content/input-merge.test.ts`
- Create: `packages/extension/tests/e2e/recording.spec.ts`

Responsibilities:

- Run the floating toolbar.
- Capture and normalize browser events.
- Manage global recording state and helper-service calls.

### Helper Package

- Create: `packages/helper/package.json`
- Create: `packages/helper/tsconfig.json`
- Create: `packages/helper/src/server.ts`
- Create: `packages/helper/src/routes/health.ts`
- Create: `packages/helper/src/routes/export.ts`
- Create: `packages/helper/src/services/export-session.ts`
- Create: `packages/helper/src/services/render-document.ts`
- Create: `packages/helper/src/services/render-pdf.ts`
- Create: `packages/helper/src/services/annotate-image.ts`
- Create: `packages/helper/src/services/filesystem-store.ts`
- Create: `packages/helper/src/templates/document.html.ts`
- Create: `packages/helper/tests/export-session.test.ts`
- Create: `packages/helper/tests/render-document.test.ts`

Responsibilities:

- Accept session payloads over localhost.
- Produce export folders, annotated screenshots, HTML, and PDF.

## Chunk 1: Workspace and Contracts

### Task 1: Bootstrap the workspace

**Files:**
- Create: `package.json`
- Create: `tsconfig.base.json`
- Create: `.gitignore`
- Create: `README.md`

- [ ] **Step 1: Write the failing workspace smoke check**

Create `package.json` with scripts that will initially fail because package folders do not exist yet.

```json
{
  "name": "browser-step-recorder",
  "private": true,
  "workspaces": [
    "packages/shared",
    "packages/extension",
    "packages/helper"
  ],
  "scripts": {
    "build": "npm run build -w @recorder/shared && npm run build -w @recorder/extension && npm run build -w @recorder/helper",
    "test": "npm run test -ws"
  }
}
```

- [ ] **Step 2: Run the workspace command to verify it fails**

Run: `npm run build`

Expected: failure indicating workspace packages are missing.

- [ ] **Step 3: Add the minimal root config**

Create:

```json
// tsconfig.base.json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "resolveJsonModule": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  }
}
```

```gitignore
node_modules/
dist/
.DS_Store
coverage/
.playwright/
exports/
```

- [ ] **Step 4: Re-run the workspace command**

Run: `npm run build`

Expected: failure moves forward to missing package-level build scripts, confirming root wiring is valid.

- [ ] **Step 5: Commit**

```bash
git init
git add package.json tsconfig.base.json .gitignore README.md
git commit -m "chore: bootstrap workspace"
```

### Task 2: Create shared contracts first

**Files:**
- Create: `packages/shared/package.json`
- Create: `packages/shared/tsconfig.json`
- Create: `packages/shared/src/session-types.ts`
- Create: `packages/shared/src/messages.ts`
- Create: `packages/shared/src/export-contract.ts`
- Create: `packages/shared/src/index.ts`
- Test: `packages/shared/tests/session-types.test.ts`

- [ ] **Step 1: Write the failing contract tests**

```ts
// packages/shared/tests/session-types.test.ts
import { describe, expect, it } from "vitest";
import { createEmptySession, isStepActionType } from "../src/session-types";

describe("session-types", () => {
  it("creates an empty session shell", () => {
    const session = createEmptySession("session-1");
    expect(session.id).toBe("session-1");
    expect(session.steps).toEqual([]);
    expect(session.tracks).toEqual([]);
  });

  it("validates supported action types", () => {
    expect(isStepActionType("click")).toBe(true);
    expect(isStepActionType("unknown")).toBe(false);
  });
});
```

- [ ] **Step 2: Run the shared test to verify it fails**

Run: `npm run test -w @recorder/shared -- --run`

Expected: FAIL because the shared package and exported functions do not exist.

- [ ] **Step 3: Implement the shared package**

```json
// packages/shared/package.json
{
  "name": "@recorder/shared",
  "version": "0.0.1",
  "type": "module",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "test": "vitest run"
  },
  "devDependencies": {
    "typescript": "^5.9.0",
    "vitest": "^3.2.0"
  }
}
```

```ts
// packages/shared/src/session-types.ts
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
  page: { url: string; title?: string };
  action: { type: StepActionType; rawValue?: string; displayText?: string };
  target?: { selectorCandidates: string[]; text?: string; bbox?: { x: number; y: number; width: number; height: number } };
  evidence?: { beforeShot?: string; afterShot?: string; highlight?: { x: number; y: number; width: number; height: number } };
  note?: string;
  timestamp: string;
  artifacts?: { markdownBlock?: string; scriptHint?: string };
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
  downloads: Array<{ id: string; stepId?: string; filename?: string; createdAt: string }>;
  notes: Array<{ id: string; stepId?: string; body: string; createdAt: string }>;
  artifacts: { exportDir?: string };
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
```

- [ ] **Step 4: Re-run the shared build and tests**

Run:
- `npm run build -w @recorder/shared`
- `npm run test -w @recorder/shared -- --run`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/shared
git commit -m "feat: add shared recorder contracts"
```

### Task 3: Scaffold the extension and helper package shells

**Files:**
- Create: `packages/extension/package.json`
- Create: `packages/extension/tsconfig.json`
- Create: `packages/extension/vite.config.ts`
- Create: `packages/extension/manifest.config.ts`
- Create: `packages/helper/package.json`
- Create: `packages/helper/tsconfig.json`
- Create: `packages/helper/src/server.ts`

- [ ] **Step 1: Write failing package smoke tests**

Add package test scripts that expect entry files:

```json
// packages/extension/package.json
{
  "name": "@recorder/extension",
  "private": true,
  "type": "module",
  "scripts": {
    "build": "vite build",
    "test": "vitest run"
  }
}
```

```json
// packages/helper/package.json
{
  "name": "@recorder/helper",
  "private": true,
  "type": "module",
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "test": "vitest run"
  }
}
```

- [ ] **Step 2: Run package builds to verify failure**

Run:
- `npm run build -w @recorder/extension`
- `npm run build -w @recorder/helper`

Expected: FAIL because entrypoints are not present yet.

- [ ] **Step 3: Add minimal package entrypoints**

```ts
// packages/extension/manifest.config.ts
export default {
  manifest_version: 3,
  name: "Browser Step Recorder",
  version: "0.0.1",
  permissions: ["storage", "tabs", "scripting", "downloads", "activeTab"],
  host_permissions: ["<all_urls>"],
  background: { service_worker: "src/background/index.ts", type: "module" },
  options_page: "src/options/index.html",
  content_scripts: [{ matches: ["<all_urls>"], js: ["src/content/index.ts"], css: ["src/content/overlay/toolbar.css"] }]
};
```

```ts
// packages/helper/src/server.ts
console.log("helper server bootstrap");
```

- [ ] **Step 4: Re-run package builds**

Run:
- `npm run build -w @recorder/extension`
- `npm run build -w @recorder/helper`

Expected: build now fails only on missing secondary files or config details that the next chunk will add.

- [ ] **Step 5: Commit**

```bash
git add packages/extension packages/helper
git commit -m "chore: scaffold extension and helper packages"
```

## Chunk 2: Recorder State and Browser Capture

### Task 4: Implement session store with tests first

**Files:**
- Create: `packages/extension/src/background/session-store.ts`
- Test: `packages/extension/tests/background/session-store.test.ts`

- [ ] **Step 1: Write the failing session-store tests**

```ts
import { describe, expect, it } from "vitest";
import { createSessionStore } from "../../src/background/session-store";

describe("session-store", () => {
  it("starts a session and appends steps with a global sequence", () => {
    const store = createSessionStore();
    store.start({ sessionId: "s1", tabId: 1, windowId: 1, url: "https://example.com" });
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
    store.start({ sessionId: "s1", tabId: 1, windowId: 1, url: "https://example.com" });
    const stepId = store.appendTransitionStepForNewTab({ openerTabId: 1, newTabId: 2, windowId: 1, url: "https://example.com/details" });
    expect(stepId).toBeTruthy();
    expect(store.getSession()?.tracks).toHaveLength(2);
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm run test -w @recorder/extension -- session-store`

Expected: FAIL because `session-store.ts` does not exist.

- [ ] **Step 3: Implement the minimal session store**

```ts
// packages/extension/src/background/session-store.ts
import { createEmptySession, type SessionRecord, type StepRecord } from "@recorder/shared";

type StartArgs = { sessionId: string; tabId: number; windowId: number; url: string };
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
      if (!session) throw new Error("No active session");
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
    appendTransitionStepForNewTab(args: { openerTabId: number; newTabId: number; windowId: number; url: string }) {
      if (!session) throw new Error("No active session");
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
```

- [ ] **Step 4: Re-run the test**

Run: `npm run test -w @recorder/extension -- session-store`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/extension/src/background/session-store.ts packages/extension/tests/background/session-store.test.ts
git commit -m "feat: add extension session store"
```

### Task 5: Implement input merge and DOM event normalization

**Files:**
- Create: `packages/extension/src/content/recording/input-merge.ts`
- Create: `packages/extension/src/content/recording/dom-recorder.ts`
- Create: `packages/extension/src/content/recording/page-context.ts`
- Create: `packages/extension/src/content/recording/selector-candidates.ts`
- Test: `packages/extension/tests/content/input-merge.test.ts`

- [ ] **Step 1: Write the failing input-merge tests**

```ts
import { describe, expect, it } from "vitest";
import { mergeInputBurst } from "../../src/content/recording/input-merge";

describe("mergeInputBurst", () => {
  it("coalesces keystrokes on the same field", () => {
    const step = mergeInputBurst([
      { targetKey: "email", value: "t" },
      { targetKey: "email", value: "te" },
      { targetKey: "email", value: "test@example.com" },
    ]);
    expect(step?.rawValue).toBe("test@example.com");
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm run test -w @recorder/extension -- input-merge`

Expected: FAIL because merge helpers do not exist.

- [ ] **Step 3: Implement normalization helpers**

```ts
// packages/extension/src/content/recording/input-merge.ts
export type InputBurstItem = { targetKey: string; value: string };

export function mergeInputBurst(events: InputBurstItem[]) {
  if (events.length === 0) return null;
  const last = events[events.length - 1];
  const first = events[0];
  if (!events.every((item) => item.targetKey === first.targetKey)) return null;
  return { targetKey: first.targetKey, rawValue: last.value };
}
```

```ts
// packages/extension/src/content/recording/selector-candidates.ts
export function getSelectorCandidates(element: Element): string[] {
  const candidates: string[] = [];
  if (element instanceof HTMLElement && element.id) candidates.push(`#${CSS.escape(element.id)}`);
  if (element instanceof HTMLElement && element.dataset.testid) candidates.push(`[data-testid="${element.dataset.testid}"]`);
  candidates.push(element.tagName.toLowerCase());
  return [...new Set(candidates)];
}
```

- [ ] **Step 4: Re-run the test**

Run: `npm run test -w @recorder/extension -- input-merge`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/extension/src/content/recording packages/extension/tests/content/input-merge.test.ts
git commit -m "feat: normalize input bursts and selector candidates"
```

### Task 6: Build the floating toolbar and content-script message flow

**Files:**
- Create: `packages/extension/src/content/index.ts`
- Create: `packages/extension/src/content/overlay/toolbar.ts`
- Create: `packages/extension/src/content/overlay/toolbar.css`
- Create: `packages/extension/src/content/overlay/highlight.ts`
- Modify: `packages/extension/src/content/recording/dom-recorder.ts`

- [ ] **Step 1: Write the failing content bootstrap test**

Add a DOM test that expects the toolbar to mount:

```ts
import { expect, it } from "vitest";
import { mountToolbar } from "../../src/content/overlay/toolbar";

it("mounts a floating toolbar once", () => {
  mountToolbar(document.body, { onStart() {}, onPause() {}, onStop() {}, onNote() {} });
  expect(document.querySelector("[data-recorder-toolbar]")).toBeTruthy();
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm run test -w @recorder/extension -- toolbar`

Expected: FAIL because toolbar implementation does not exist.

- [ ] **Step 3: Implement the toolbar and bootstrap**

```ts
// packages/extension/src/content/overlay/toolbar.ts
type ToolbarActions = {
  onStart(): void;
  onPause(): void;
  onStop(): void;
  onNote(): void;
};

export function mountToolbar(root: ParentNode, actions: ToolbarActions) {
  if (root.querySelector("[data-recorder-toolbar]")) return;
  const container = document.createElement("div");
  container.dataset.recorderToolbar = "true";
  container.innerHTML = `
    <div class="recorder-toolbar">
      <button data-action="start">Start</button>
      <button data-action="pause">Pause</button>
      <button data-action="stop">Stop</button>
      <button data-action="note">Note</button>
    </div>
  `;
  container.addEventListener("click", (event) => {
    const action = (event.target as HTMLElement).dataset.action;
    if (action === "start") actions.onStart();
    if (action === "pause") actions.onPause();
    if (action === "stop") actions.onStop();
    if (action === "note") actions.onNote();
  });
  document.documentElement.appendChild(container);
}
```

```ts
// packages/extension/src/content/index.ts
import { mountToolbar } from "./overlay/toolbar";

mountToolbar(document, {
  onStart() { chrome.runtime.sendMessage({ type: "recording/start" }); },
  onPause() { chrome.runtime.sendMessage({ type: "recording/pause" }); },
  onStop() { chrome.runtime.sendMessage({ type: "recording/stop" }); },
  onNote() { chrome.runtime.sendMessage({ type: "recording/add-note", payload: { body: window.prompt("Note") ?? "" } }); },
});
```

- [ ] **Step 4: Re-run the test**

Run: `npm run test -w @recorder/extension -- toolbar`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/extension/src/content
git commit -m "feat: add floating toolbar and content bootstrap"
```

### Task 7: Wire background message handling, tab transitions, and downloads

**Files:**
- Create: `packages/extension/src/background/index.ts`
- Create: `packages/extension/src/background/downloads.ts`
- Create: `packages/extension/src/background/helper-client.ts`
- Modify: `packages/extension/src/background/session-store.ts`

- [ ] **Step 1: Write a failing background integration test**

```ts
import { describe, expect, it, vi } from "vitest";
import { createBackgroundController } from "../../src/background/index";

describe("background controller", () => {
  it("exports the session through the helper client on stop", async () => {
    const exportSession = vi.fn().mockResolvedValue({ htmlPath: "exports/run/index.html", pdfPath: "exports/run/index.pdf" });
    const controller = createBackgroundController({ exportSession });
    controller.startRecording({ tabId: 1, windowId: 1, url: "https://example.com" });
    await controller.stopRecording();
    expect(exportSession).toHaveBeenCalledTimes(1);
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm run test -w @recorder/extension -- background`

Expected: FAIL because the controller is not implemented.

- [ ] **Step 3: Implement the background controller**

```ts
// packages/extension/src/background/index.ts
import { createSessionStore } from "./session-store";

export function createBackgroundController(deps: { exportSession(session: unknown): Promise<unknown> }) {
  const store = createSessionStore();

  return {
    startRecording(args: { tabId: number; windowId: number; url: string }) {
      store.start({ sessionId: crypto.randomUUID(), ...args });
    },
    pauseRecording() {
      const session = store.getSession();
      if (session) session.status = "paused";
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
      if (!session) return null;
      session.status = "stopped";
      session.endedAt = new Date().toISOString();
      return deps.exportSession(session);
    },
  };
}
```

- [ ] **Step 4: Re-run the test**

Run: `npm run test -w @recorder/extension -- background`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/extension/src/background
git commit -m "feat: wire background recording controller"
```

## Chunk 3: Helper Service and Export Pipeline

### Task 8: Create the helper HTTP surface and export session service

**Files:**
- Create: `packages/helper/src/routes/health.ts`
- Create: `packages/helper/src/routes/export.ts`
- Create: `packages/helper/src/services/export-session.ts`
- Create: `packages/helper/src/services/filesystem-store.ts`
- Test: `packages/helper/tests/export-session.test.ts`

- [ ] **Step 1: Write the failing export-service test**

```ts
import { describe, expect, it } from "vitest";
import { buildExportPaths } from "../src/services/export-session";

describe("buildExportPaths", () => {
  it("creates deterministic export file paths", () => {
    const paths = buildExportPaths("session-1");
    expect(paths.htmlPath).toContain("session-1");
    expect(paths.pdfPath).toContain("session-1");
  });
});
```

- [ ] **Step 2: Run the helper test to verify it fails**

Run: `npm run test -w @recorder/helper -- export-session`

Expected: FAIL because export services do not exist.

- [ ] **Step 3: Implement the helper route and service**

```ts
// packages/helper/src/services/export-session.ts
export function buildExportPaths(sessionId: string) {
  return {
    dir: `exports/${sessionId}`,
    htmlPath: `exports/${sessionId}/index.html`,
    pdfPath: `exports/${sessionId}/index.pdf`,
  };
}
```

```ts
// packages/helper/src/routes/export.ts
import { buildExportPaths } from "../services/export-session";

export async function registerExportRoute(app: import("fastify").FastifyInstance) {
  app.post("/exports", async (request) => {
    const session = request.body as { id: string };
    return buildExportPaths(session.id);
  });
}
```

- [ ] **Step 4: Re-run the helper test**

Run: `npm run test -w @recorder/helper -- export-session`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/helper/src packages/helper/tests/export-session.test.ts
git commit -m "feat: add helper export service shell"
```

### Task 9: Render annotated HTML and PDF from one model

**Files:**
- Create: `packages/helper/src/services/render-document.ts`
- Create: `packages/helper/src/services/annotate-image.ts`
- Create: `packages/helper/src/services/render-pdf.ts`
- Create: `packages/helper/src/templates/document.html.ts`
- Test: `packages/helper/tests/render-document.test.ts`

- [ ] **Step 1: Write the failing render-document test**

```ts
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
    } as any);
    expect(html).toContain("Step 1");
    expect(html).toContain("shots/step-1.png");
  });
});
```

- [ ] **Step 2: Run the helper render test to verify it fails**

Run: `npm run test -w @recorder/helper -- render-document`

Expected: FAIL because document rendering does not exist.

- [ ] **Step 3: Implement rendering from a single template**

```ts
// packages/helper/src/templates/document.html.ts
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
```

```ts
// packages/helper/src/services/render-document.ts
import { documentTemplate } from "../templates/document.html";

export async function renderDocument(session: { id: string; steps: Array<any> }) {
  const body = session.steps.map((step) => `
    <section class="step">
      <h2>Step ${step.seq}</h2>
      <p>${step.action.displayText ?? step.action.type}</p>
      ${step.evidence?.afterShot ? `<img src="${step.evidence.afterShot}" alt="Step ${step.seq}" />` : ""}
    </section>
  `).join("");
  return documentTemplate(body);
}
```

- [ ] **Step 4: Re-run the helper render test**

Run: `npm run test -w @recorder/helper -- render-document`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/helper/src/services packages/helper/src/templates packages/helper/tests/render-document.test.ts
git commit -m "feat: render export document and pdf shell"
```

### Task 10: Connect extension export to the helper service

**Files:**
- Modify: `packages/extension/src/background/helper-client.ts`
- Modify: `packages/extension/src/background/index.ts`
- Modify: `packages/helper/src/server.ts`
- Test: `packages/extension/tests/e2e/recording.spec.ts`

- [ ] **Step 1: Write the failing end-to-end export test**

```ts
import { expect, test } from "@playwright/test";

test("records a simple flow and requests export", async ({ page }) => {
  await page.goto("data:text/html,<button id='login'>Login</button>");
  await page.click("#login");
  const exportRequest = await page.evaluate(() => window.__lastExportRequest);
  expect(exportRequest.steps).toHaveLength(1);
  expect(exportRequest.steps[0].action.type).toBe("click");
});
```

Use a helper mock server or a background stub so the assertion checks the actual exported payload instead of a dummy truthy check.

- [ ] **Step 2: Run the end-to-end test to verify it fails**

Run: `npm run test -w @recorder/extension -- recording.spec.ts`

Expected: FAIL because the extension test harness and helper wiring are not complete.

- [ ] **Step 3: Implement helper client wiring**

```ts
// packages/extension/src/background/helper-client.ts
export async function exportSession(session: unknown) {
  const response = await fetch("http://127.0.0.1:4317/exports", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(session),
  });
  if (!response.ok) throw new Error(`Helper export failed: ${response.status}`);
  return response.json();
}
```

```ts
// packages/helper/src/server.ts
import Fastify from "fastify";
import { registerExportRoute } from "./routes/export";

const app = Fastify({ logger: true });
await registerExportRoute(app);
await app.listen({ host: "127.0.0.1", port: 4317 });
```

- [ ] **Step 4: Re-run the extension and helper tests**

Run:
- `npm run test -w @recorder/helper -- --run`
- `npm run test -w @recorder/extension -- --run`

Expected: unit tests PASS; e2e may still expose remaining browser harness gaps, which should be fixed before moving on.

- [ ] **Step 5: Commit**

```bash
git add packages/extension/src/background/helper-client.ts packages/extension/src/background/index.ts packages/helper/src/server.ts packages/extension/tests/e2e/recording.spec.ts
git commit -m "feat: connect extension exports to local helper"
```

## Chunk 4: Hardening, Packaging, and Validation

### Task 11: Handle failure cases and restricted pages

**Files:**
- Modify: `packages/extension/src/background/index.ts`
- Modify: `packages/extension/src/content/index.ts`
- Modify: `packages/extension/src/content/recording/screenshot.ts`
- Modify: `packages/helper/src/routes/export.ts`
- Test: `packages/extension/tests/background/session-store.test.ts`

- [ ] **Step 1: Write the failing resilience tests**

Add tests for:
- helper unavailable returns a surfaced error without discarding the session
- screenshot failure preserves the step with missing evidence
- restricted page sets a clear warning state

- [ ] **Step 2: Run the resilience tests to verify they fail**

Run: `npm run test -w @recorder/extension -- resilience`

Expected: FAIL because fallback handling is incomplete.

- [ ] **Step 3: Implement the minimal fallbacks**

Code requirements:
- `stopRecording()` returns `{ status: "export_failed", session }` when helper export throws.
- Screenshot capture errors produce `evidence: {}` rather than aborting step creation.
- Restricted pages show a non-blocking toolbar warning.

- [ ] **Step 4: Re-run the resilience tests**

Run: `npm run test -w @recorder/extension -- resilience`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/extension packages/helper
git commit -m "fix: harden recorder export and screenshot failures"
```

### Task 12: Validate full flows and package the first release

**Files:**
- Modify: `README.md`
- Modify: `packages/extension/manifest.config.ts`
- Modify: `packages/extension/src/options/main.ts`
- Modify: `packages/helper/src/server.ts`
- Test: `packages/extension/tests/e2e/recording.spec.ts`

- [ ] **Step 1: Expand the end-to-end test coverage**

Add Playwright scenarios for:
- single-tab click plus input flow
- new-tab transition flow
- download flow with helper export

- [ ] **Step 2: Run the full verification suite**

Run:
- `npm run build`
- `npm run test`

Expected: PASS across shared, extension, and helper packages.

- [ ] **Step 3: Add release-facing docs**

Document:
- how to install the unpacked extension
- how to start the helper service
- how to run tests
- where exported files are written
- known limitations for restricted pages and cross-origin iframes

- [ ] **Step 4: Build the release artifacts**

Run:
- `npm run build -w @recorder/extension`
- `npm run build -w @recorder/helper`

Expected:
- unpacked extension bundle in `packages/extension/dist`
- runnable helper output in `packages/helper/dist`

- [ ] **Step 5: Commit**

```bash
git add README.md packages/extension packages/helper
git commit -m "docs: prepare first recorder release"
```

## Plan Review Notes

- Chunk 1 review target: workspace boundaries and contract completeness.
- Chunk 2 review target: capture responsibilities and file size discipline.
- Chunk 3 review target: export contract alignment with the spec.
- Chunk 4 review target: resilience coverage and release readiness.

## Execution Notes

- Use TDD for each task in order.
- Do not skip the shared package; extension and helper contracts must stay aligned.
- Keep screenshot rendering and PDF generation inside the helper package.
- If `git init` is undesired, replace commit steps with checkpoint tags in the execution log, but keep the same boundaries.

Plan complete and saved to `docs/superpowers/plans/2026-03-17-browser-step-recorder.md`. Ready to execute?
