import Link from "next/link";
import { and, desc, eq, gte } from "drizzle-orm";
import { BookOpen, ChevronRight, Mic, Sparkles } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { db } from "@/db";
import { activitySessions, workoutDayChoices } from "@/db/schema";
import { requireAppUser } from "@/lib/app-user";
import {
  formatMatTime,
  JIU_JITSU,
  jiuJitsuSummaryDays,
  jiuJitsuSummaryStart,
  summarizeJiuJitsuSessions,
} from "@/lib/jiu-jitsu";
import { jiuJitsuTechniques } from "@/lib/jiu-jitsu-curriculum";
import { dateISOInTimeZone, formatDate, todayISO } from "@/lib/utils";
import LogJiuJitsuButton from "./LogJiuJitsuButton";
import TrainingTodayToggle from "./TrainingTodayToggle";

export default async function JiuJitsuPage() {
  const user = await requireAppUser();
  const today = todayISO();
  const fields = {
    id: activitySessions.id,
    startedAt: activitySessions.startedAt,
    durationSeconds: activitySessions.durationSeconds,
    effort: activitySessions.effort,
  };
  const mine = and(eq(activitySessions.userId, user.id), eq(activitySessions.type, JIU_JITSU));
  const [windowRows, recent, [todayPlan]] = await Promise.all([
    db.select(fields).from(activitySessions)
      .where(and(mine, gte(activitySessions.startedAt, jiuJitsuSummaryStart(today)))),
    db.select(fields).from(activitySessions)
      .where(mine).orderBy(desc(activitySessions.startedAt), desc(activitySessions.id)).limit(5),
    db.select({ planned: workoutDayChoices.jiuJitsu }).from(workoutDayChoices)
      .where(and(eq(workoutDayChoices.userId, user.id), eq(workoutDayChoices.day, today))),
  ]);
  const summary = summarizeJiuJitsuSessions(windowRows, today);
  const dayLabel = (startedAt: Date) => {
    const day = dateISOInTimeZone(startedAt);
    return day === today ? "Today" : formatDate(day);
  };

  return (
    <>
      <PageHeader title="Jiu-jitsu" description="Log your classes, review your rolls, and find techniques to drill." />
      <div className="mb-5 flex flex-wrap gap-2">
        <LogJiuJitsuButton />
        <Link className="btn-ghost min-h-11 flex-1 whitespace-nowrap px-3" href="/coach" prefetch={false}>
          <Sparkles size={17} aria-hidden="true" /> Ask Coach
        </Link>
      </div>

      <div className="grid items-start gap-5 min-[1060px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <TrainingTodayToggle day={today} initialPlanned={todayPlan?.planned ?? false} />
          <section aria-labelledby="mat-summary-heading" className="card p-4">
            <h2 id="mat-summary-heading" className="label mb-3">Last {jiuJitsuSummaryDays} days</h2>
            <dl className="grid grid-cols-3 gap-2 text-center">
              <div className="min-w-0">
                <dt className="text-xs text-muted">Sessions</dt>
                <dd className="mt-1 font-display text-2xl tabular-nums">{summary.sessions}</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs text-muted">Mat time</dt>
                <dd className="mt-1 whitespace-nowrap font-display text-2xl tabular-nums">{formatMatTime(summary.matSeconds)}</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs text-muted">Last session</dt>
                <dd className="mt-1 font-display text-2xl">{recent[0] ? dayLabel(recent[0].startedAt) : "—"}</dd>
              </div>
            </dl>
            {summary.untimed > 0 && (
              <p className="mt-3 text-xs text-muted">
                {summary.untimed} {summary.untimed === 1 ? "session has" : "sessions have"} no duration and {summary.untimed === 1 ? "is" : "are"} not in mat time.
              </p>
            )}
          </section>

          <section aria-labelledby="recent-sessions-heading">
            <h2 id="recent-sessions-heading" className="section-title">Recent sessions</h2>
            {recent.length === 0 ? (
              <p className="card p-4 text-sm text-muted">No sessions yet. Log a class or open mat to see it here.</p>
            ) : (
              <ul className="space-y-2">
                {recent.map((session) => (
                  <li key={session.id}>
                    <Link href={`/workouts/cardio/${session.id}/summary`} className="card surface-link flex min-h-14 items-center gap-3 p-3">
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-extrabold">{dayLabel(session.startedAt)}</span>
                        <span className="mt-0.5 block text-xs text-muted">
                          {session.durationSeconds ? formatMatTime(session.durationSeconds) : "No duration"}
                          {session.effort && <> · <span className="capitalize">{session.effort}</span></>}
                        </span>
                      </span>
                      <ChevronRight size={17} aria-hidden="true" className="shrink-0 text-muted" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="space-y-2">
          <Link href="/jiu-jitsu/journal" className="card surface-link flex min-h-16 items-center gap-3 p-4" prefetch={false}>
            <span className="icon-frame"><Mic size={18} aria-hidden="true" /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-extrabold">Roll journal</span>
              <span className="mt-0.5 block text-xs text-muted">Talk through a roll and get a drill for your next class.</span>
            </span>
            <ChevronRight size={17} aria-hidden="true" className="shrink-0 text-muted" />
          </Link>
          <Link href="/jiu-jitsu/library" className="card surface-link flex min-h-16 items-center gap-3 p-4">
            <span className="icon-frame"><BookOpen size={18} aria-hidden="true" /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-extrabold">Technique library</span>
              <span className="mt-0.5 block text-xs text-muted">{jiuJitsuTechniques.length} Gi and No-Gi techniques by level, with demonstrations.</span>
            </span>
            <ChevronRight size={17} aria-hidden="true" className="shrink-0 text-muted" />
          </Link>
        </div>
      </div>
    </>
  );
}
