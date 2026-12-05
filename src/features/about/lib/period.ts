// src/features/about/lib/period.ts
//
// Month arithmetic for the experience timeline. No "use client" and no
// "server-only": the timeline (a client component) imports toMonthIndex to
// sort, and app/about/page.tsx (a server component) imports durationLabel.

import type { MonthStr, Period } from "@/features/about/types";

/** "2025-05" -> a single integer, so periods compare and subtract as months. */
export function toMonthIndex(s: `${number}-${MonthStr}`): number {
  const [yStr, mStr] = s.split("-") as [string, MonthStr];
  return Number(yStr) * 12 + (Number(mStr) - 1);
}

/**
 * "1 year 8 months", counting both the start and the end month, which is how
 * LinkedIn counts. An open period runs to the month `now` falls in.
 *
 * `now` is a parameter rather than a `new Date()` in here, so the one place
 * that decides what "today" is stays the caller: app/about/page.tsx, on the
 * server. The label used to be computed inside the client timeline, which put
 * the build month into the static HTML and then recomputed it in the browser.
 * Once the month rolled over the two disagreed and React reported a hydration
 * mismatch.
 *
 * The month is read in UTC so a build on a local machine and a regeneration
 * on Vercel agree. An Istanbul visitor sees the label turn over at 03:00 on
 * the first of the month instead of midnight, which is inside the page's
 * one-day revalidate window anyway.
 */
export function durationLabel(period: Period, now: Date): string {
  const start = toMonthIndex(period.start);
  const end = period.end
    ? toMonthIndex(period.end)
    : now.getUTCFullYear() * 12 + now.getUTCMonth();
  const months = Math.max(0, end - start + 1);
  const years = Math.floor(months / 12);
  const rem = months % 12;
  const parts: string[] = [];
  if (years > 0) parts.push(`${years} ${years === 1 ? "year" : "years"}`);
  if (rem > 0) parts.push(`${rem} ${rem === 1 ? "month" : "months"}`);
  if (parts.length === 0) return "< 1 month";
  return parts.join(" ");
}
