# Browser Step Recorder Design

**Author**: Codex
**Date**: 2026-03-17
**Status**: Draft for Review

## Overview

This document defines the design for a Chromium browser extension that records user actions and exports step-by-step operational documentation with screenshots and annotations. The primary output is a human-readable document. Script generation is a secondary capability and should reuse the same recording model.

The product should support complete business flows across multiple tabs, new windows, and downloads. Recording is controlled from an in-page floating toolbar. Export should support HTML and PDF in the first version, with Markdown and Playwright-compatible script output reserved as derived formats.

## Background

The user needs a browser-based step recorder plugin that can capture realistic operating flows and turn them into detailed instructions. The highest-value outcome is a clear document with step descriptions, screenshots, and visible callouts. The solution may use a local helper service to provide stronger export and rendering capabilities than a pure extension implementation can reliably provide.

## Goals

- Support Chromium browsers first, including Chrome and Edge.
- Record a full user flow across multiple tabs, new windows, page navigation, scrolling, input, clicks, and downloads.
- Control recording from a floating toolbar rendered inside the page.
- Auto-generate readable steps and allow the user to add manual notes during recording.
- Export a structured HTML document with screenshots and annotations.
- Export PDF from the same HTML source to preserve layout consistency.
- Preserve enough structured data to support later script generation.

## Non-Goals

- Firefox support in V1.
- Automatic masking or sensitive data detection.
- A complex in-extension document editor.
- Cloud sync, team collaboration, or server-side storage.
- Complete Playwright code generation in V1.

## User Experience Summary

1. The user starts recording from an in-page floating toolbar.
2. The extension records actions across tabs and windows as one session.
3. The user can pause recording or add notes at any time.
4. The extension captures screenshots around important actions and stores DOM targeting metadata.
5. The user stops recording.
6. The extension sends the session to a local helper service.
7. The local helper service renders HTML, applies screenshot annotations, and generates PDF.
8. The user receives export files on the local machine.

## High-Level Architecture

```mermaid
graph TD
    U["User actions in browser"] --> C["Content scripts + floating toolbar"]
    C --> B["Extension background service worker"]
    B --> S["Session store"]
    B --> L["Local helper service"]
    L --> R["Renderer and annotation pipeline"]
    R --> H["HTML export"]
    R --> P["PDF export"]
    S --> L
```

## Components

### 1. Content Script and Floating Toolbar

Responsibilities:

- Render an in-page toolbar with `start`, `pause`, `stop`, and `add note`.
- Listen for user interactions on the current page.
- Extract element metadata such as visible text, bounding box, and selector candidates.
- Trigger screenshot capture requests and local highlight overlays when needed.
- Avoid recording the toolbar itself as a user action.

Key notes:

- The toolbar is the primary control surface during recording.
- Content scripts should keep raw event collection local and forward normalized events to the background worker.
- Input events should be coalesced into one logical step instead of one step per keystroke.

### 2. Background Service Worker

Responsibilities:

- Maintain the active recording session across tabs and windows.
- Assign global step sequence numbers.
- Correlate tab creation, window creation, navigation, and download events.
- Merge content-script events into normalized `StepRecord` objects.
- Coordinate with the local helper service for export and asset transfer.

Key notes:

- The background worker is the session authority.
- Recording should remain stable even when the user opens a new tab or window as part of the flow.
- This layer owns debounce, dedupe, and state transitions such as `idle`, `recording`, `paused`, and `exporting`.

### 3. Local Helper Service

Responsibilities:

- Receive a complete session payload and screenshot assets from the extension.
- Generate human-readable step text blocks from recorded actions.
- Render screenshot annotations such as highlight boxes, arrows, or step numbers.
- Generate HTML output from a reusable export template.
- Convert the final HTML to PDF.
- Persist exported project data so the same session can be re-exported later.

Key notes:

- The local helper service is required because PDF generation and screenshot post-processing are stronger and easier to control outside the extension sandbox.
- The service should not own browser event recording or floating UI behavior.

### 4. Export Template Layer

Responsibilities:

- Map normalized session data into a stable document model.
- Produce consistent sections for HTML, PDF, Markdown, and future script exports.
- Keep rendering logic separate from recording logic.

Key notes:

- This layer is the contract between capture and output.
- Future exports should consume the same intermediate model rather than rereading raw browser events.

## Data Model

### SessionRecord

Represents one end-to-end recording.

Suggested fields:

- `id`
- `status`
- `startedAt`
- `endedAt`
- `browser`
- `tracks[]`
- `steps[]`
- `downloads[]`
- `notes[]`
- `artifacts`

### TrackRecord

Represents one browser context, typically one tab or one window branch within a session.

Suggested fields:

- `id`
- `sessionId`
- `tabId`
- `windowId`
- `openerTrackId`
- `createdFromStepId`
- `initialUrl`
- `title`

### StepRecord

Represents one normalized step used by all exports.

Suggested fields:

```ts
type StepRecord = {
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
    type:
      | "click"
      | "input"
      | "scroll"
      | "navigate"
      | "open-tab"
      | "switch-tab"
      | "download"
      | "note";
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
```

## Event Capture and Normalization

### Core Event Types

V1 should support:

- Click
- Input
- Scroll
- Navigation
- Open tab or open window
- Switch to a newly created tab
- Download
- Manual note insertion

### Normalization Rules

- Consecutive input events on the same field become one logical input step.
- Scroll events should be debounced so only meaningful viewport changes are preserved.
- Navigation should be represented as a step, not inferred only from surrounding clicks.
- A click that opens a new tab should generate a distinct transition step before steps in the new tab begin.
- Download records should capture filename and triggering step when possible.
- Repeated technical noise, such as DOM mutations without user intent, must be ignored.

## Multi-Tab and Multi-Window Flow

The session is global. Tracks represent parallel browser contexts. Steps use a single global sequence number so the exported document reads as one timeline.

Example:

1. Step 5 in tab A clicks `Open details`.
2. Background detects tab B created from tab A.
3. Step 6 is recorded as `Open new tab`.
4. Step 7 and onward continue inside tab B.

This model keeps the final document readable while still preserving enough context for future automation export.

## Screenshot and Annotation Strategy

### Recommended Strategy

- Default to an `after` screenshot for normal steps.
- Capture both `before` and `after` screenshots for important transitions:
  - Form submit
  - Navigation change
  - New tab or new window
  - Download trigger
  - Major modal open or close

### Rationale

- Capturing every step before and after adds too much volume.
- Capturing only manual screenshots reduces the product value and makes the workflow too fragile.
- The hybrid strategy keeps exports readable while controlling asset count and processing time.

### Annotation Scope in V1

- Rectangular highlight around the target element.
- Optional step number badge.
- Optional note text below the screenshot in the document, not directly drawn on image.

### Known Limitations

- Cross-origin iframes may not expose all target details.
- Some websites may restrict or complicate capture behavior.
- Dynamic layouts can make bounding boxes stale if screenshots are delayed.

## Export Design

### Primary Output: HTML

HTML is the source of truth for document rendering. It should include:

- Title or cover section
- Session summary
- Ordered step list
- Step title
- Auto-generated description
- Screenshot with highlight
- URL or page title when useful
- Manual notes
- Download records

### Derived Output: PDF

PDF should be produced from the HTML output inside the local helper service. This avoids maintaining a separate PDF layout system.

### Secondary Outputs

- Markdown: lightweight text export with image references.
- Playwright hint output: partial or staged output in V1, full executable export deferred.

## Suggested Step Description Rules

Examples:

- Click action: `Click "Submit" button on Checkout page`
- Input action: `Enter "test@example.com" into Email field`
- Navigation action: `Navigate to Order Details page`
- Download action: `Download file "invoice.pdf"`
- Note action: `Note: Verify the generated order number`

The local helper service may refine wording templates, but the recording model should not depend on AI or cloud processing in V1.

## MVP Scope

V1 must include:

- Chromium extension with Manifest V3
- In-page floating toolbar
- Recording of click, input, scroll, navigation, new tab, new window, and download
- Manual note insertion during recording
- Session normalization in background worker
- Local helper service
- HTML export with screenshots and highlight boxes
- PDF export from generated HTML

V1 should not include:

- Sensitive data masking
- Advanced document editing UI
- Full script replay engine
- Cloud sync or team sharing

## Technology Recommendation

### Extension

- TypeScript
- Vite-based build
- Chrome Extension Manifest V3

### Local Helper Service

- Node.js
- Fastify or Express
- Playwright or Puppeteer for HTML-to-PDF rendering
- Sharp or Canvas-based processing for image annotation

### Persistence

- Local filesystem export directory
- JSON session file plus image assets

## Error Handling

The design should explicitly handle:

- Local helper service unavailable
- Export request timeout
- Tab closed during recording
- Page reload during recording
- Screenshot capture failure
- Download metadata unavailable or delayed
- Restricted pages where injection or capture is not allowed

Fallback behavior:

- Keep recording session data even if export fails.
- Mark steps with missing screenshots rather than dropping the step.
- Surface restricted-page limitations clearly to the user.

## Testing Strategy

### Unit Tests

- Step normalization rules
- Input merge logic
- Scroll debounce logic
- Session and track sequencing
- Export template generation

### Integration Tests

- Record a single-tab flow
- Record a multi-tab flow
- Record a download-triggering flow
- Export HTML and PDF from a saved session
- Recover gracefully when local helper service is unavailable

### Manual Validation

- Confirm toolbar does not interfere with target page actions
- Confirm screenshots match annotated targets
- Confirm exported document remains readable for long flows

## Security and Privacy Considerations

- All captured data remains local in V1.
- The user requested raw screenshots with no masking by default.
- The extension should request only permissions required for recording and export.
- The local helper service should bind only to localhost by default.

## Risks and Open Questions

### Risks

- Cross-origin iframe coverage may be incomplete.
- Browser restrictions can affect screenshots on internal or protected pages.
- Download-to-step association may require careful timing heuristics.

### Open Questions for Implementation Planning

- Whether screenshot capture should use extension APIs, content overlays, or a hybrid path per page type.
- Whether annotation rendering should happen only in the local helper service or support a lightweight preview path in the extension.
- Whether the export directory should use one folder per session or one project with session history.

## Alternatives Considered

### Pure Extension

Rejected for V1 because it increases difficulty around PDF generation, cross-context coordination, and post-processing quality.

### Cloud-Backed Service

Rejected for V1 because it adds privacy, infrastructure, and account complexity without supporting the immediate goal.

## Implementation Readiness Summary

This scope is appropriate for one implementation plan if it is broken into the following workstreams:

- Extension shell and recording state
- Event normalization and session model
- Screenshot and asset pipeline
- Local helper service and export rendering
- Validation and packaging
