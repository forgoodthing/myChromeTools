import { mountToolbar } from "./overlay/toolbar";

mountToolbar(document, {
  onStart() {
    chrome.runtime.sendMessage({ type: "recording/start" });
  },
  onPause() {
    chrome.runtime.sendMessage({ type: "recording/pause" });
  },
  onStop() {
    chrome.runtime.sendMessage({ type: "recording/stop" });
  },
  onNote() {
    chrome.runtime.sendMessage({
      type: "recording/add-note",
      payload: { body: window.prompt("Note") ?? "" },
    });
  },
});
