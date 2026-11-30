import { describeDynamicToolTitle, searchToolLabelParts } from "./toolActivity.ts";

/** @public */
export function dynamicToolTitle(
  toolName: string | null | undefined,
  input: unknown,
  retainedTitle?: string | null,
): string | undefined {
  const title = describeDynamicToolTitle(toolName, input, retainedTitle);
  switch (title?.kind) {
    case undefined:
      return undefined;
    case "title":
      return title.title;
    case "computer-use":
      return "Computer use";
    case "run-javascript":
      return "Run JavaScript";
    case "skill":
      return `Skill: ${title.name}`;
  }
}

/** @public */
export function formatSearchToolLabel(
  data: Record<string, unknown> | undefined,
): string | undefined {
  const { query, glob, target } = searchToolLabelParts(data);
  if (query && target) return `Searched ${query} in ${target}`;
  if (glob && target) return `Searched files ${glob} in ${target}`;
  if (glob) return `Searched files ${glob}`;
  if (query) return `Searched ${query}`;
  if (target) return `Searched in ${target}`;
  return undefined;
}

/** @public */
export function formatReadToolLabel(path: string, extraCount = 0): string {
  const trimmed = path.trim();
  if (!trimmed) {
    return extraCount > 0 ? `Read file +${extraCount} more` : "Read file";
  }
  return extraCount > 0 ? `Read ${trimmed} +${extraCount} more` : `Read ${trimmed}`;
}
