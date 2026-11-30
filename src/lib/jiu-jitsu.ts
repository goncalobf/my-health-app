import { z } from "zod";
import { dateISOInTimeZone, shiftISODate, startOfAppDay } from "./utils";

export const JIU_JITSU = "jiu_jitsu";
export const jiuJitsuEfforts = ["easy", "moderate", "hard"] as const;
export type JiuJitsuEffort = (typeof jiuJitsuEfforts)[number];

export const jiuJitsuLog = z.object({
  type: z.literal(JIU_JITSU),
  day: z.string().date(),
  durationSeconds: z.number().int().positive().max(12 * 60 * 60).nullish(),
  effort: z.enum(jiuJitsuEfforts).nullish(),
  notes: z.string().trim().max(1000).nullish(),
}).strict();

// Date-only logs use a time within the selected Fitlog day for sorting.
export function dateJiuJitsuLog(day: string, durationSeconds: number | null, now: Date) {
  const dayStart = startOfAppDay(day).getTime();
  const finished = Math.min(now.getTime(), dayStart + 12 * 60 * 60_000);
  return {
    startedAt: new Date(Math.max(dayStart, finished - (durationSeconds ?? 0) * 1000)),
    finishedAt: new Date(finished),
  };
}

export const jiuJitsuSummaryDays = 30;

export function jiuJitsuSummaryStart(today: string) {
  return startOfAppDay(shiftISODate(today, 1 - jiuJitsuSummaryDays));
}

export function summarizeJiuJitsuSessions(
  sessions: readonly { startedAt: Date; durationSeconds: number | null }[],
  today: string,
) {
  const from = shiftISODate(today, 1 - jiuJitsuSummaryDays);
  const recent = sessions.filter(({ startedAt }) => {
    const day = dateISOInTimeZone(startedAt);
    return day >= from && day <= today;
  });
  return {
    sessions: recent.length,
    matSeconds: recent.reduce((total, { durationSeconds }) => total + (durationSeconds ?? 0), 0),
    untimed: recent.filter(({ durationSeconds }) => durationSeconds == null).length,
  };
}

export function formatMatTime(seconds: number) {
  const minutes = Math.round(seconds / 60);
  const hours = Math.floor(minutes / 60);
  if (!hours) return `${minutes} min`;
  return minutes % 60 ? `${hours}h ${minutes % 60}m` : `${hours}h`;
}
