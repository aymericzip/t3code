import type { UsageSource } from "@t3tools/contracts";

import {
  formatRelativeHourShort as formatRelativeHourShortWith,
  usageSourceMessages as usageSourceMessagesWith,
} from "./usageFormat.ts";
import type { UsageContractMismatch } from "./usageMerge.ts";

/** @public */
export function usageSourceMessages(sources: readonly UsageSource[]): readonly string[] {
  return usageSourceMessagesWith(sources, (count) =>
    count === 1
      ? `${count} malformed or inconsistent usage record was skipped; usage may be incomplete.`
      : `${count} malformed or inconsistent usage records were skipped; usage may be incomplete.`,
  );
}

/** @public */
export function formatUsageContractMismatch(
  environmentLabel: string,
  mismatch: Pick<UsageContractMismatch, "direction">,
): string {
  return mismatch.direction === "serverBehind"
    ? `${environmentLabel} runs an older server version and is excluded from totals.`
    : `This client is older than the server on ${environmentLabel}; its usage is excluded from totals.`;
}

/** @public */
export function formatRelativeHourShort(
  hourStart: string,
  relativeTo: string,
  timeZone?: string,
  hour12 = true,
  locale?: string,
): string {
  return formatRelativeHourShortWith(
    hourStart,
    relativeTo,
    timeZone,
    hour12,
    (hour, daysAgo) => (daysAgo === 0 ? `${hour} today` : `${hour} yesterday`),
    locale,
  );
}
