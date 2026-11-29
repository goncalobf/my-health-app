import "server-only";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { jiuJitsuRollEntries } from "@/db/schema";
import { rollHistoryPageSize, rollPatternLimit, type RollInput, type RollReview } from "./jiu-jitsu-journal";

export function readRollEntries(userId: number, page: number) {
  return db.select({
    id: jiuJitsuRollEntries.id,
    format: jiuJitsuRollEntries.format,
    level: jiuJitsuRollEntries.level,
    notes: jiuJitsuRollEntries.notes,
    review: jiuJitsuRollEntries.review,
    createdAt: jiuJitsuRollEntries.createdAt,
  }).from(jiuJitsuRollEntries)
    .where(eq(jiuJitsuRollEntries.userId, userId))
    .orderBy(desc(jiuJitsuRollEntries.createdAt), desc(jiuJitsuRollEntries.id))
    .offset((page - 1) * rollHistoryPageSize)
    .limit(rollHistoryPageSize + 1);
}

export function readRecentRollPractice(userId: number) {
  return db.select({
    format: jiuJitsuRollEntries.format,
    review: jiuJitsuRollEntries.review,
    createdAt: jiuJitsuRollEntries.createdAt,
  }).from(jiuJitsuRollEntries)
    .where(eq(jiuJitsuRollEntries.userId, userId))
    .orderBy(desc(jiuJitsuRollEntries.createdAt), desc(jiuJitsuRollEntries.id))
    .limit(rollPatternLimit);
}

export async function saveRollEntry(userId: number, entry: RollInput & { id: string; review: RollReview }) {
  await db.insert(jiuJitsuRollEntries).values({ ...entry, userId }).onConflictDoNothing({
    target: [jiuJitsuRollEntries.userId, jiuJitsuRollEntries.id],
  });
}

export async function deleteRollEntry(userId: number, id: string) {
  const [deleted] = await db.delete(jiuJitsuRollEntries)
    .where(and(eq(jiuJitsuRollEntries.userId, userId), eq(jiuJitsuRollEntries.id, id)))
    .returning({ id: jiuJitsuRollEntries.id });
  return Boolean(deleted);
}
