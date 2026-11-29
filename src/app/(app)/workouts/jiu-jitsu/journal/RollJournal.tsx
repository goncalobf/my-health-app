"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ChevronDown, LoaderCircle, Mic, Sparkles, Square } from "lucide-react";
import { jiuJitsuFormats } from "@/lib/jiu-jitsu-curriculum";
import {
  rollFormat, rollLevel, rollLessons, rollNoteLimit, rollReview,
  type RollEntry, type RollInput, type RollPracticeSummary, type RollReview,
} from "@/lib/jiu-jitsu-journal";
import TechniqueCard from "../TechniqueCard";
import RollPractice, { rollTechniqueResult } from "./RollPractice";
import { useRollRecording } from "./useRollRecording";

const journalApi = "/api/jiu-jitsu/journal";
const journalPath = "/workouts/jiu-jitsu/journal";

async function journalRequest(path: string, method: "POST" | "DELETE", data: unknown) {
  const response = await fetch(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const payload = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) throw new Error(payload?.error ?? "The journal is temporarily unavailable. Try again.");
  return payload;
}

function RollReviewContent({ review, format }: { review: RollReview; format: RollInput["format"] }) {
  const lessons = rollLessons(review.techniqueIds, format);
  const techniques = review.techniques ?? [];
  return (
    <div className="min-w-0 space-y-5 text-sm leading-relaxed [overflow-wrap:anywhere]">
      <p>{review.summary}</p>
      {review.sequence.length > 0 && (
        <div>
          <h3 className="label mb-2">Roll sequence</h3>
          <ol className="space-y-1.5">
            {review.sequence.map((moment, index) => (
              <li key={index} className="flex flex-col items-start gap-1.5">
                {index > 0 && <ArrowDown className="ml-2.5 text-accent" size={14} aria-hidden="true" />}
                <span className="max-w-full rounded-lg bg-surface-2 px-3 py-2">{moment}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
      {techniques.length > 0 && (
        <div>
          <h3 className="label mb-2">Techniques from your roll</h3>
          <ul className="space-y-2">
            {techniques.map((technique, index) => (
              <li className="rounded-xl border border-border p-3" key={index}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                  <p className="font-semibold">{technique.name}</p>
                  <p className="text-xs text-muted">{rollTechniqueResult(technique)}</p>
                </div>
                <blockquote className="mt-1 border-l-2 border-border pl-2 text-xs text-muted">
                  {technique.quote}
                </blockquote>
              </li>
            ))}
          </ul>
        </div>
      )}
      <dl className="space-y-3 rounded-xl border border-border bg-surface-2 p-3">
        <div><dt className="label mb-1">Next-session focus</dt><dd>{review.focus}</dd></div>
        <div><dt className="label mb-1">Partner drill</dt><dd>{review.drill}</dd></div>
      </dl>
      {lessons.length > 0 && (
        <div>
          <h3 className="label mb-2">Related demonstrations</h3>
          <div className="space-y-2">
            {lessons.map((technique) => <TechniqueCard key={technique.id} technique={technique} format={format} />)}
          </div>
        </div>
      )}
    </div>
  );
}

function SavedRoll({ entry, onDelete }: { entry: RollEntry; onDelete: () => void }) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    setDeleting(true);
    setError("");
    try {
      await journalRequest(journalApi, "DELETE", { id: entry.id });
      onDelete();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Couldn’t delete this review.");
      setDeleting(false);
    }
  }

  return (
    <details className="card group">
      <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 rounded-[1.25rem] p-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          <span className="block text-xs text-muted">{entry.dateLabel} · {jiuJitsuFormats[entry.format].name} · {entry.level}</span>
          <span className="mt-0.5 block truncate text-sm font-extrabold">{entry.review.summary}</span>
        </span>
        <ChevronDown aria-hidden="true" className="shrink-0 text-muted group-open:rotate-180" size={18} />
      </summary>
      <div className="space-y-4 border-t border-border p-4">
        <RollReviewContent review={entry.review} format={entry.format} />
        <details className="rounded-xl border border-border p-3">
          <summary className="cursor-pointer text-sm font-semibold">Your notes</summary>
          <p className="mt-2 whitespace-pre-wrap text-sm text-muted [overflow-wrap:anywhere]">{entry.notes}</p>
        </details>
        {confirming ? (
          <div className="space-y-2">
            <p className="text-sm">Delete this entry from your journal?</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-ghost min-h-11" disabled={deleting} onClick={() => setConfirming(false)}>Cancel</button>
              <button type="button" className="btn-primary min-h-11" disabled={deleting} onClick={remove}>
                {deleting ? "Deleting…" : "Delete entry"}
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className="btn-ghost min-h-11" onClick={() => setConfirming(true)}>Delete review</button>
        )}
        {error && <p role="alert" className="text-sm text-accent">{error}</p>}
      </div>
    </details>
  );
}

export default function RollJournal({ entries, initialFormat, initialLevel, page, practice }: {
  entries: RollEntry[];
  initialFormat: RollInput["format"];
  initialLevel: RollInput["level"];
  page: number;
  practice: RollPracticeSummary;
}) {
  const [format, setFormat] = useState(initialFormat);
  const [level, setLevel] = useState(initialLevel);
  const [notes, setNotes] = useState("");
  const [draft, setDraft] = useState<{ id: string; input: RollInput; review: RollReview }>();
  const [pending, setPending] = useState<"reviewing" | "saving" | null>(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [deleted, setDeleted] = useState<string[]>([]);
  const reviewHeading = useRef<HTMLHeadingElement>(null);
  const router = useRouter();
  const { phase, start, stop } = useRollRecording((transcript) => {
    const combined = [notes.trim(), transcript].filter(Boolean).join("\n\n");
    setNotes(combined.slice(0, rollNoteLimit));
    if (combined.length > rollNoteLimit) setStatus("The transcript reached the note limit. Review the text before continuing.");
  }, setError);
  const busy = phase !== "idle" || pending !== null;
  const visibleEntries = entries.filter(({ id }) => !deleted.includes(id));

  async function analyze(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || notes.trim().length < 10) return;
    const input = { format, level, notes: notes.trim() };
    setPending("reviewing");
    setError("");
    setStatus("");
    try {
      const payload = await journalRequest(journalApi + "/review", "POST", input);
      const result = rollReview.safeParse(payload?.review);
      if (!result.success) throw new Error("Coach returned an incomplete review. Try again.");
      setDraft({ id: crypto.randomUUID(), input, review: result.data });
      requestAnimationFrame(() => reviewHeading.current?.focus());
    } catch (error) {
      setError(error instanceof Error ? error.message : "Couldn’t review your notes.");
    } finally {
      setPending(null);
    }
  }

  async function save() {
    if (!draft || busy) return;
    setPending("saving");
    setError("");
    try {
      await journalRequest(journalApi, "POST", { ...draft.input, id: draft.id, review: draft.review });
      setDraft(undefined);
      setNotes("");
      setStatus("Review saved to your journal.");
      if (page === 1) router.refresh();
      else router.replace(`${journalPath}?format=${format}&level=${level}`);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Couldn’t save this review.");
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="space-y-6">
      <section className="card space-y-4 p-4 min-[375px]:p-5" aria-labelledby="review-heading">
        {draft ? (
          <>
            <h2 id="review-heading" ref={reviewHeading} tabIndex={-1} className="font-display text-2xl">Coach review</h2>
            <RollReviewContent review={draft.review} format={draft.input.format} />
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-primary min-h-11 flex-1" disabled={busy} onClick={save}>
                {pending === "saving" ? "Saving…" : "Save to journal"}
              </button>
              <button type="button" className="btn-ghost min-h-11" disabled={busy} onClick={() => { setDraft(undefined); setError(""); }}>
                Edit notes
              </button>
            </div>
          </>
        ) : (
          <form className="space-y-4" onSubmit={analyze}>
            <h2 id="review-heading" className="font-display text-2xl">Review a roll</h2>
            <div className="grid grid-cols-2 gap-2">
              <div className="min-w-0">
                <label htmlFor="roll-format" className="label mb-1.5 block">Format</label>
                <select id="roll-format" className="input" value={format} disabled={busy} onChange={(event) => setFormat(rollFormat.parse(event.target.value))}>
                  {rollFormat.options.map((item) => <option key={item} value={item}>{jiuJitsuFormats[item].name}</option>)}
                </select>
              </div>
              <div className="min-w-0">
                <label htmlFor="roll-level" className="label mb-1.5 block">Practice level</label>
                <select id="roll-level" className="input" value={level} disabled={busy} onChange={(event) => setLevel(rollLevel.parse(event.target.value))}>
                  {rollLevel.options.map((item) => <option key={item}>{item}</option>)}
                </select>
              </div>
            </div>
            <div className="rounded-xl border border-border bg-surface-2 p-3">
              <button
                type="button"
                className="btn-ghost min-h-11 w-full"
                disabled={phase !== "recording" && (busy || notes.length >= rollNoteLimit)}
                onClick={phase === "recording" ? stop : start}
              >
                {phase === "recording" ? <Square size={16} aria-hidden="true" /> : <Mic size={18} aria-hidden="true" />}
                {phase === "recording" ? "Stop and transcribe" : "Record voice note"}
              </button>
              <p role="status" className="mt-2 text-xs leading-relaxed text-muted">
                {phase === "requesting" && "Waiting for microphone access…"}
                {phase === "recording" && "Recording. It stops automatically after one minute."}
                {phase === "transcribing" && "Transcribing your voice note…"}
                {phase === "idle" && "Up to one minute. OpenAI transcribes the audio. Fitlog saves text when you save the review."}
              </p>
            </div>
            <label className="block">
              <span className="label mb-1.5 block">Roll notes</span>
              <textarea
                className="input min-h-28 resize-y"
                value={notes}
                maxLength={rollNoteLimit}
                disabled={busy}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="I started on bottom in half guard. My partner passed to side control, and I managed to recover my guard…"
              />
            </label>
            <button type="submit" className="btn-primary min-h-11 w-full" disabled={busy || notes.trim().length < 10}>
              {pending === "reviewing" ? <LoaderCircle className="animate-spin" size={17} aria-hidden="true" /> : <Sparkles size={17} aria-hidden="true" />}
              {pending === "reviewing" ? "Reviewing your roll…" : "Review with Coach"}
            </button>
          </form>
        )}
        {error && <p role="alert" className="text-sm text-accent">{error}</p>}
        {status && <p role="status" className="text-sm text-muted">{status}</p>}
      </section>
      <RollPractice practice={practice} />
      <section className="space-y-3" aria-labelledby="saved-rolls-heading">
        <h2 id="saved-rolls-heading" className="font-display text-2xl">Saved reviews</h2>
        {visibleEntries.length === 0 && <p className="card p-4 text-sm text-muted">{page === 1 ? "Your saved rolls will appear here." : "There are no reviews on this page."}</p>}
        {visibleEntries.map((entry) => (
          <SavedRoll key={entry.id} entry={entry} onDelete={() => {
            setDeleted((current) => [...current, entry.id]);
            router.refresh();
          }} />
        ))}
      </section>
    </div>
  );
}
