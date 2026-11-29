import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import { requireAppUser } from "@/lib/app-user";
import { rollFormat, rollHistoryPageSize, rollLevel, summarizeRollPractice } from "@/lib/jiu-jitsu-journal";
import { readRecentRollPractice, readRollEntries } from "@/lib/jiu-jitsu-journal-storage";
import { formatDate, dateISOInTimeZone } from "@/lib/utils";
import RollJournal from "./RollJournal";

const journalPath = "/workouts/jiu-jitsu/journal";

export default async function RollJournalPage({ searchParams }: {
  searchParams: Promise<{ format?: string | string[]; level?: string | string[]; page?: string | string[] }>;
}) {
  const user = await requireAppUser();
  const query = await searchParams;
  const initialFormat = rollFormat.catch("gi").parse(query.format);
  const initialLevel = rollLevel.catch("Beginner").parse(query.level);
  const page = typeof query.page === "string" && /^\d{1,6}$/.test(query.page)
    ? Math.max(1, Number(query.page)) : 1;
  const [rows, recent] = await Promise.all([
    readRollEntries(user.id, page),
    readRecentRollPractice(user.id),
  ]);
  const entries = rows.slice(0, rollHistoryPageSize).map(({ createdAt, ...entry }) => ({
    ...entry, dateLabel: formatDate(dateISOInTimeZone(createdAt)),
  }));
  const practice = summarizeRollPractice(recent.map(({ createdAt, ...entry }) => ({
    ...entry, dateLabel: formatDate(dateISOInTimeZone(createdAt)),
  })));
  const journalPage = (page: number) => ({
    pathname: journalPath,
    query: { format: initialFormat, level: initialLevel, page },
  });

  return (
    <>
      <PageHeader
        title="Roll journal"
        back="/workouts/jiu-jitsu"
        description="Talk through a practice roll, see the positions you went through, and pick one thing to drill next."
      />
      <RollJournal page={page} initialFormat={initialFormat} initialLevel={initialLevel} entries={entries} practice={practice} />
      {(page > 1 || rows.length > rollHistoryPageSize) && (
        <nav aria-label="Journal history pages" className="mt-3 flex flex-wrap gap-2">
          {page > 1 && <Link className="btn-ghost" href={journalPage(page - 1)}>Newer entries</Link>}
          {rows.length > rollHistoryPageSize && <Link className="btn-ghost" href={journalPage(page + 1)}>Older entries</Link>}
        </nav>
      )}
    </>
  );
}
