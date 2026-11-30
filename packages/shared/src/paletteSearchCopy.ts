import type { SearchMatchHintField } from "./paletteSearch.ts";

const MATCH_HINT_LABELS: Readonly<Record<SearchMatchHintField, string>> = {
  "pull-request": "PR",
  branch: "Branch",
  project: "Project",
  environment: "Environment",
  reference: "ID or link",
};

/** @public */
export function searchMatchHintLabel(field: SearchMatchHintField): string {
  return MATCH_HINT_LABELS[field];
}
