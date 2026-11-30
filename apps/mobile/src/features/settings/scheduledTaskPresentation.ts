import { messageWithValues } from "../../i18n/messages";

import { m, type MessageResolver } from "../../i18n/messages";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const INTERVAL_UNITS = [
  [7 * DAY, "i18n:every_week", "i18n:count_plural_one_count_week_other_count_weeks"],
  [DAY, "i18n:every_day", "i18n:count_plural_one_count_day_other_count_days"],
  [HOUR, "i18n:every_hour", "i18n:count_plural_one_count_hour_other_count_hours"],
  [
    MINUTE,
    "i18n:every_minute",
    "i18n:count_plural_one_count_minute_other_count_minutes",
  ],
  [
    1_000,
    "i18n:every_second",
    "i18n:count_plural_one_count_second_other_count_seconds",
  ],
  [
    1,
    "i18n:every_millisecond",
    "i18n:count_plural_one_count_millisecond_other_count_milliseconds",
  ],
] as const;

export function formatScheduledTaskInterval(everyMs: number, resolve: MessageResolver = m): string {
  let remaining = everyMs;
  const parts: string[] = [];
  for (const [size, every, amount] of INTERVAL_UNITS) {
    const count = Math.floor(remaining / size);
    if (count === 0) continue;
    if (count === 1 && remaining === everyMs && remaining === size) return resolve(every);
    parts.push(resolve(amount, { count }));
    remaining %= size;
  }
  return resolve(messageWithValues("i18n:every_duration", { duration: parts.join(" ") }));
}

function localCalendarDay(date: Date): number {
  // Compare calendar days, not 24-hour spans: DST days can have 23 or 25 hours.
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY;
}

const WEEKDAY_KEYS = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
] as const;

export function formatNextScheduledTaskRun(
  nextRunAt: string,
  now: number,
  resolve: MessageResolver = m,
): string {
  const next = new Date(nextRunAt);
  const current = new Date(now);
  const remaining = next.getTime() - now;
  if (!Number.isFinite(remaining)) return resolve("i18n:next_run_unavailable");
  if (remaining <= 0) return resolve("i18n:next_run_due");

  const days = localCalendarDay(next) - localCalendarDay(current);
  if (days === 0) {
    if (remaining < MINUTE) return resolve("i18n:next_run_in_less_than_a_minute");
    const minutes = Math.round(remaining / MINUTE);
    if (minutes < 60) {
      return resolve(
        messageWithValues("i18n:count_plural_one_next_run_in_count_minute_other", { count: minutes }),
      );
    }
    return resolve(
      messageWithValues("i18n:count_plural_one_next_run_in_count_hour_other", { count: Math.round(remaining / HOUR) }),
    );
  }

  const time = next.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  if (days === 1) return resolve(messageWithValues("i18n:next_run_tomorrow_at_time", { time }));
  if (days <= 7) {
    return resolve(
      messageWithValues("i18n:day_select_sunday_next_run_next_sunday_at_time", { day: WEEKDAY_KEYS[next.getDay()] ?? "saturday", time }),
    );
  }
  const date = next.toLocaleDateString([], {
    month: "short",
    day: "numeric",
    ...(next.getFullYear() !== current.getFullYear() ? { year: "numeric" as const } : {}),
  });
  return resolve(messageWithValues("i18n:next_run_date_at_time", { date, time }));
}
