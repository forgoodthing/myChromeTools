// @vitest-environment jsdom

import { expect, it } from "vitest";
import { mountToolbar } from "../../src/content/overlay/toolbar";

it("mounts a floating toolbar once", () => {
  mountToolbar(document.body, {
    onStart() {},
    onPause() {},
    onStop() {},
    onNote() {},
  });

  expect(document.querySelector("[data-recorder-toolbar]")).toBeTruthy();
});
