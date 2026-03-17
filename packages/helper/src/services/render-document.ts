import { documentTemplate } from "../templates/document.html";

type RenderableStep = {
  seq: number;
  action: {
    type: string;
    displayText?: string;
  };
  evidence?: {
    afterShot?: string;
  };
};

type RenderableSession = {
  id: string;
  steps: RenderableStep[];
};

export async function renderDocument(session: RenderableSession) {
  const body = session.steps
    .map(
      (step) => `
    <section class="step">
      <h2>Step ${step.seq}</h2>
      <p>${step.action.displayText ?? step.action.type}</p>
      ${step.evidence?.afterShot ? `<img src="${step.evidence.afterShot}" alt="Step ${step.seq}" />` : ""}
    </section>
  `,
    )
    .join("");

  return documentTemplate(body);
}
