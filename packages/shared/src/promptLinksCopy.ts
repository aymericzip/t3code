import {
  type LinkedPrompt,
  type NewThreadLink,
  parseNewThreadLink as parseNewThreadLinkWith,
  parseThreadLinkPrompt as parseThreadLinkPromptWith,
  PROMPT_LINK_MAX_PROMPT_LENGTH,
  type PromptLinkError,
  type PromptLinkResult,
} from "./promptLinks.ts";

function promptLinkErrorMessage(error: PromptLinkError): string {
  switch (error) {
    case "prompt-too-long":
      return `This prompt is longer than ${PROMPT_LINK_MAX_PROMPT_LENGTH.toLocaleString("en-US")} characters, so T3 Code did not open it.`;
    case "prompt-only-hidden":
      return "This prompt had only hidden characters, so it may be malicious. T3 Code did not open it.";
    case "unreadable-pull-request":
      return "This link names a pull request T3 Code cannot read.";
    case "missing-prompt":
      return "This link has no prompt.";
    case "unreadable-repository":
      return "This link names a repository T3 Code cannot read.";
  }
}

/** @public */
export function parseNewThreadLink(search: string): PromptLinkResult<NewThreadLink> {
  return parseNewThreadLinkWith(search, (error) => promptLinkErrorMessage(error));
}

/** @public */
export function parseThreadLinkPrompt(search: string): PromptLinkResult<LinkedPrompt | null> {
  return parseThreadLinkPromptWith(search, (error) => promptLinkErrorMessage(error));
}
