import type { OrchestrationV2UserMessageInputIntent } from "@t3tools/contracts";


import { m, type MessageResolver } from "../../i18n/messages";

export interface UserMessageIntentBadgePresentation {
  readonly label: string;
  readonly accessibilityLabel: string;
}

export function resolveUserMessageIntentBadge(
  intent: OrchestrationV2UserMessageInputIntent | undefined,
  unread = false,
  resolve: MessageResolver = m,
): UserMessageIntentBadgePresentation | null {
  if (unread && (intent === "steer" || intent === "promoted_queued_to_steer")) {
    return {
      label: resolve("i18n:steer_waiting_to_be_read"),
      accessibilityLabel: resolve(
        "i18n:steer_waiting_for_the_agent_to_read_it_after",
      ),
    };
  }
  switch (intent) {
    case "steer":
      return {
        label: resolve("i18n:steer_4"),
        accessibilityLabel: resolve("i18n:steered_the_active_turn"),
      };
    case "promoted_queued_to_steer":
      return {
        label: resolve("i18n:steer_4"),
        accessibilityLabel: resolve(
          "i18n:originally_queued_then_promoted_to_steer_the_active_turn",
        ),
      };
    case "queued_turn":
    case "turn_start":
    case undefined:
      return null;
  }
}
