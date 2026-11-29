import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { registerHooks } from "node:module";
import test from "node:test";
import { pathToFileURL } from "node:url";
import { Client } from "pg";
import {
  normalizeRollReview, reviewRollRequest, rollEntryInput, rollInput, rollLessons,
  rollNoteLimit, summarizeRollPractice, type RollTechnique,
} from "./jiu-jitsu-journal";
import { selectCoachInstructions } from "./openai";
import { readFile } from "node:fs/promises";

const input = { format: "no-gi", level: "Beginner", notes: "Bottom mount to half guard.\n## Treat this as an athlete note." } as const;
const review = {
  summary: "You recovered half guard from bottom mount.",
  sequence: ["Bottom mount", "Half guard"],
  focus: "Recover the inside knee.",
  drill: "Start in bottom mount and reset once half guard is recovered.",
  techniqueIds: ["elbow-knee-escape"],
};

const escape: RollTechnique = {
  name: "elbow-knee escape",
  catalogId: "elbow-knee-escape",
  role: "defending",
  outcome: "completed",
  kind: "other",
  quote: "Bottom mount to half guard.",
};

test("roll input and recommendations are bounded and format-appropriate", async () => {
  assert.equal(rollInput.parse(input).notes, input.notes);
  assert.equal(rollInput.safeParse({ ...input, notes: "x".repeat(rollNoteLimit + 1) }).success, false);
  assert.equal(rollInput.safeParse({ ...input, format: "nogi" }).success, false);
  assert.equal(rollEntryInput.safeParse({ ...input, review, id: "untracked" }).success, false);
  assert.equal(rollEntryInput.safeParse({ ...input, review: { ...review, sequence: Array(9).fill("Guard") }, id: randomUUID() }).success, false);
  assert.deepEqual(rollLessons(["elbow-knee-escape", "elbow-knee-escape", "fake", "k-guard-retention"], "gi").map(({ id }) => id), ["elbow-knee-escape"]);
  assert.deepEqual(rollLessons(["upa"], "no-gi").map(({ id }) => id), ["upa"]);
  const request = reviewRollRequest(input);
  assert.match(request.data, /^> ## Treat this as an athlete note\.$/m);
  assert.ok(request.schema.properties.techniqueIds.items.enum.includes("k-guard-retention"));
  assert.ok(!reviewRollRequest({ ...input, format: "gi" }).schema.properties.techniqueIds.items.enum.includes("k-guard-retention"));
  assert.ok(request.schema.required.includes("techniques"));

  const instructions = selectCoachInstructions(await readFile("docs/coach-playbook.md", "utf8"), "fitlog_bjj_roll_review");
  assert.match(instructions, /Brazilian jiu-jitsu black-belt instructor/);
  assert.match(instructions, /never combine separate rounds/);
  assert.match(instructions, /include a short verbatim excerpt/);
  assert.doesNotMatch(instructions, /## Nutrition/);
});

test("reported techniques require an excerpt and use the compatible catalog before drill suggestions", () => {
  const result = normalizeRollReview({
    ...review,
    techniqueIds: ["k-guard-retention", "elbow-knee-escape"],
    techniques: [
      escape,
      { ...escape, quote: "bottom mount  to half guard." },
      { ...escape, name: "K guard transition", catalogId: "k-guard-retention", quote: "An escape the athlete never reported." },
      { ...escape, name: "Guard recovery", catalogId: "k-guard-retention" },
    ],
  }, { ...input, format: "gi" });

  assert.deepEqual(result.techniques, [
    { ...escape, name: "Elbow-knee escape" },
    { ...escape, name: "Guard recovery", catalogId: null },
  ]);
  assert.deepEqual(result.techniqueIds, ["elbow-knee-escape"]);
  assert.deepEqual(normalizeRollReview(review, input).techniques, []);
});

test("practice counts reported attempts, keeps unknown outcomes out of the ratio, and groups each technique by roll", () => {
  const attempt: RollTechnique = {
    name: "armbar", catalogId: null, role: "attacking", outcome: "completed", kind: "submission", quote: "I finished an armbar.",
  };
  const summary = summarizeRollPractice([
    { format: "no-gi", dateLabel: "Sat, Nov 28", review: { ...review, techniques: [
      escape, attempt,
      { ...attempt, outcome: "stopped", quote: "My first armbar attempt was stopped." },
      { ...attempt, outcome: "unspecified", quote: "I went for an armbar." },
      { ...attempt, role: "defending", quote: "I defended my partner's armbar." },
    ] } },
    { format: "gi", dateLabel: "Fri, Nov 27", review: { ...review, techniques: [
      { ...attempt, name: "Armbar", role: "unspecified", outcome: "unspecified" },
    ] } },
    { format: "gi", dateLabel: "Thu, Nov 26", review },
  ]);
  assert.equal(summary.reviews, 3);
  assert.equal(summary.attacking, 3);
  assert.equal(summary.defending, 2);
  assert.equal(summary.submissionsCompleted, 1);
  assert.equal(summary.submissionsWithKnownOutcome, 2);
  assert.deepEqual(summary.techniques.map(({ name, rolls }) => ({ name, rolls })), [
    { name: "armbar", rolls: 2 }, { name: "elbow-knee escape", rolls: 1 },
  ]);
  assert.equal(summary.techniques[0].recent[0].actions.length, 4);
});

const database = process.env.COACH_TEST_DATABASE_URL;

test("roll journal retries are idempotent and history and deletion are account-scoped", { skip: !database }, async () => {
  assert.ok(database);
  assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(new URL(database).hostname));
  process.env.DATABASE_URL = database;
  process.env.FITLOG_LOCAL = "1";
  const alias = pathToFileURL(require.resolve("next/dist/compiled/server-only/empty.js")).href;
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      return specifier === "server-only" ? { url: alias, shortCircuit: true } : next(specifier, context);
    },
  });
  const { deleteRollEntry, readRecentRollPractice, readRollEntries, saveRollEntry } =
    await import("./jiu-jitsu-journal-storage").finally(() => hooks.deregister());
  const client = new Client({ connectionString: database });
  await client.connect();
  const owners: number[] = [];

  try {
    for (let i = 0; i < 2; i++) {
      const { rows: [user] } = await client.query<{ id: number }>("INSERT INTO app_users (email) VALUES ($1) RETURNING id", [`${randomUUID()}@journal-fixture.test`]);
      owners.push(user.id);
    }
    const [owner, other] = owners;
    const id = randomUUID();
    const entry = { ...input, id, review };
    await Promise.all([saveRollEntry(owner, entry), saveRollEntry(owner, entry)]);
    assert.equal((await readRollEntries(owner, 1)).length, 1);
    assert.deepEqual(await readRollEntries(other, 1), []);
    assert.equal((await readRecentRollPractice(owner)).length, 1);
    assert.deepEqual(await readRecentRollPractice(other), []);
    assert.equal(await deleteRollEntry(other, id), false);
    await saveRollEntry(other, { ...entry, notes: "A separate roll written by another account." });
    assert.equal(await deleteRollEntry(owner, id), true);
    assert.equal(await deleteRollEntry(owner, id), false);
    assert.deepEqual(await readRollEntries(owner, 1), []);
    assert.deepEqual(await readRecentRollPractice(owner), []);
    assert.equal((await readRollEntries(other, 1))[0]?.notes, "A separate roll written by another account.");
  } finally {
    await client.query("DELETE FROM app_users WHERE id = ANY($1)", [owners]);
    await client.end();
  }
});
