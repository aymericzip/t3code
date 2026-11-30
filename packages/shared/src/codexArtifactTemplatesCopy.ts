import type { CodexArtifactTemplateKind } from "./codexArtifactTemplates.ts";

const PRESENTATION_LABEL_BY_KIND = {
  document: "Document template",
  presentation: "Presentation template",
  spreadsheet: "Spreadsheet template",
  site: "Site template",
  "google-docs": "Google Doc template",
  "google-slides": "Google Slides template",
  "google-sheets": "Google Sheet template",
  image: "Image template",
  email: "Email template",
  slack: "Slack template",
} satisfies Record<CodexArtifactTemplateKind, string>;

/** @public */
export function codexArtifactTemplatePresentationLabel(kind: CodexArtifactTemplateKind): string {
  return PRESENTATION_LABEL_BY_KIND[kind];
}
