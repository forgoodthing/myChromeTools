export function getSelectorCandidates(element: Element): string[] {
  const candidates: string[] = [];

  if (element instanceof HTMLElement && element.id) {
    candidates.push(`#${CSS.escape(element.id)}`);
  }

  if (element instanceof HTMLElement && element.dataset.testid) {
    candidates.push(`[data-testid="${element.dataset.testid}"]`);
  }

  candidates.push(element.tagName.toLowerCase());

  return [...new Set(candidates)];
}
