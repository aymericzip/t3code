import { PREVIEW_ERROR_CODE_MESSAGES } from "./previewConstants";

/** Components pass `useMessages()` so the message follows a language switch. */
export function describePreviewError(description: string): string {
  const friendly = PREVIEW_ERROR_CODE_MESSAGES[description];
  if (friendly) return friendly;
  if (description.length > 0) return description;
  return "Network error";
}
