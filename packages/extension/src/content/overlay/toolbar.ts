type ToolbarActions = {
  onStart(): void;
  onPause(): void;
  onStop(): void;
  onNote(): void;
};

export function mountToolbar(root: ParentNode, actions: ToolbarActions) {
  if (root.querySelector("[data-recorder-toolbar]")) {
    return;
  }

  const container = document.createElement("div");
  container.dataset.recorderToolbar = "true";
  container.innerHTML = `
    <div class="recorder-toolbar">
      <button data-action="start" type="button">Start</button>
      <button data-action="pause" type="button">Pause</button>
      <button data-action="stop" type="button">Stop</button>
      <button data-action="note" type="button">Note</button>
    </div>
  `;

  container.addEventListener("click", (event) => {
    const target = event.target as HTMLElement | null;
    const action = target?.dataset.action;

    if (action === "start") actions.onStart();
    if (action === "pause") actions.onPause();
    if (action === "stop") actions.onStop();
    if (action === "note") actions.onNote();
  });

  document.documentElement.appendChild(container);
}
