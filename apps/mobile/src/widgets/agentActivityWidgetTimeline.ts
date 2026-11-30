import type { RelayAgentActivityAggregateState } from "@t3tools/contracts/relay";
import { messageWithValues } from "../i18n/messages";

import { m, type MessageResolver } from "../i18n/messages";

import type { AgentActivityProps, AgentActivityText } from "./AgentActivity";

// The widget only refreshes while the app is open, so after this long it stops
// claiming an agent is still working. Matches the Live Activity's stale date.
export const AGENT_ACTIVITY_WIDGET_STALE_AFTER_MS = 10 * 60_000;

export type AgentActivityWidgetSource =
  | { readonly kind: "signed-out" }
  | { readonly kind: "unavailable" }
  | { readonly kind: "loading" }
  | { readonly kind: "snapshot"; readonly aggregate: RelayAgentActivityAggregateState | null };

function countTable(maxCount: number, format: (count: number) => string) {
  return Object.fromEntries(
    Array.from({ length: maxCount }, (_, index) => [String(index + 1), format(index + 1)]),
  );
}

/** Translated widget copy, with count tables for counts up to `maxCount`. */
export function agentActivityText(
  maxCount: number,
  resolve: MessageResolver = m,
): AgentActivityText {
  return {
    outOfDate: resolve("i18n:out_of_date"),
    failed: resolve("i18n:failed_7"),
    done: resolve("i18n:done_5"),
    workFailed: resolve("i18n:agent_work_failed"),
    workCompleted: resolve("i18n:agent_work_completed"),
    statusOutOfDate: resolve("i18n:agent_status_out_of_date"),
    approval: resolve("i18n:approval_2"),
    input: resolve("i18n:input_3"),
    noActiveAgents: resolve("i18n:no_active_agents"),
    activeAgents: countTable(maxCount, (count) =>
      resolve(
        messageWithValues("i18n:count_plural_one_count_active_agent_other_count_active", { count }),
      ),
    ),
    active: countTable(maxCount, (count) =>
      resolve(
        messageWithValues("i18n:count_plural_one_count_active_other_count_active", { count }),
      ),
    ),
    needAttention: countTable(maxCount, (count) =>
      resolve(
        messageWithValues("i18n:count_plural_one_count_needs_attention_other_count_need", { count }),
      ),
    ),
    needYou: countTable(maxCount, (count) =>
      resolve(messageWithValues("i18n:count_plural_one_count_needs_you_other_count_need", { count })),
    ),
  };
}

export function agentActivityWidgetTimeline(
  source: AgentActivityWidgetSource,
  now: number,
  resolve: MessageResolver = m,
) {
  const updatedAt = new Date(now).toISOString();
  if (source.kind !== "snapshot" || !source.aggregate) {
    const props: AgentActivityProps = {
      text: agentActivityText(0, resolve),
      title: "T3 Code",
      subtitle:
        source.kind === "signed-out"
          ? resolve(messageWithValues("i18n:sign_in_to_product_to_see_agents", { product: "T3 Connect" }))
          : source.kind === "unavailable"
            ? resolve(messageWithValues("i18n:couldn_t_reach_product", { product: "T3 Connect" }))
            : source.kind === "loading"
              ? resolve("i18n:loading_agents")
              : resolve("i18n:no_active_agents"),
      activeCount: 0,
      updatedAt,
      activities: [],
    };
    return [{ date: new Date(now), props }];
  }

  const { aggregate } = source;
  const props: AgentActivityProps = {
    text: agentActivityText(Math.max(aggregate.activeCount, aggregate.activities.length), resolve),
    title: aggregate.title,
    subtitle: aggregate.subtitle,
    activeCount: aggregate.activeCount,
    updatedAt: aggregate.updatedAt,
    activities: aggregate.activities,
  };
  const hasInFlightRows = props.activities.some(
    (row) => row.phase !== "completed" && row.phase !== "failed",
  );
  if (!hasInFlightRows) {
    return [{ date: new Date(now), props }];
  }
  const staleProps: AgentActivityProps = {
    ...props,
    activities: props.activities.map((row) =>
      row.phase === "completed" || row.phase === "failed"
        ? row
        : { ...row, phase: "stale", status: resolve("i18n:out_of_date") },
    ),
  };
  return [
    { date: new Date(now), props },
    { date: new Date(now + AGENT_ACTIVITY_WIDGET_STALE_AFTER_MS), props: staleProps },
  ];
}
