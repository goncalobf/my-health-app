"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { jiuJitsuFormats } from "@/lib/jiu-jitsu-curriculum";
import { rollPatternLimit, type RollPracticeSummary, type RollTechnique } from "@/lib/jiu-jitsu-journal";

const pageSize = 8;

export function rollTechniqueResult({ role, outcome }: Pick<RollTechnique, "role" | "outcome">) {
  const roles = { attacking: "Attacking", defending: "Defending", unspecified: "Role unspecified" };
  const outcomes = { completed: "Completed", stopped: "Stopped", unspecified: "Outcome unspecified" };
  return `${roles[role]} · ${outcomes[outcome]}`;
}

export default function RollPractice({ practice }: { practice: RollPracticeSummary }) {
  const [visible, setVisible] = useState(pageSize);
  if (!practice.techniques.length) return null;
  const { reviews, attacking, defending, submissionsCompleted, submissionsWithKnownOutcome, techniques } = practice;

  return (
    <section className="card space-y-4 p-4 min-[375px]:p-5" aria-labelledby="roll-practice-heading">
      <div>
        <h2 id="roll-practice-heading" className="font-display text-2xl">Roll patterns</h2>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          {reviews === rollPatternLimit ? `Last ${reviews} saved reviews` : `From ${reviews} saved ${reviews === 1 ? "review" : "reviews"}`}.
        </p>
      </div>
      <dl className="grid grid-cols-2 gap-2 min-[550px]:grid-cols-3">
        <div className="rounded-xl bg-surface-2 p-3">
          <dt className="label">Attacking actions</dt>
          <dd className="mt-1 font-display text-2xl tabular-nums">{attacking}</dd>
        </div>
        <div className="rounded-xl bg-surface-2 p-3">
          <dt className="label">Defending actions</dt>
          <dd className="mt-1 font-display text-2xl tabular-nums">{defending}</dd>
        </div>
        <div className="col-span-2 rounded-xl bg-surface-2 p-3 min-[550px]:col-span-1">
          <dt className="label">Submissions completed</dt>
          <dd className="mt-1">
            {submissionsWithKnownOutcome > 0 ? (
              <>
                <span className="font-display text-2xl tabular-nums">{submissionsCompleted}/{submissionsWithKnownOutcome}</span>
                <span className="mt-1 block text-xs text-muted">Attempts with reported outcomes</span>
              </>
            ) : (
              <span className="text-xs text-muted">No attempts with a reported outcome yet.</span>
            )}
          </dd>
        </div>
      </dl>
      <div>
        <h3 className="label mb-2">Technique history</h3>
        <div className="divide-y divide-border rounded-xl border border-border">
          {techniques.slice(0, visible).map(({ name, rolls, recent }) => (
            <details className="group/technique" key={name}>
              <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
                <span className="min-w-0 flex-1 break-words font-semibold">{name}</span>
                <span className="shrink-0 text-xs text-muted">{rolls} {rolls === 1 ? "roll" : "rolls"}</span>
                <ChevronDown className="shrink-0 text-muted group-open/technique:rotate-180" size={16} aria-hidden="true" />
              </summary>
              <ul className="space-y-2 px-3 pb-3">
                {recent.map(({ dateLabel, format, actions }, index) => (
                  <li className="rounded-lg bg-surface-2 p-2 text-xs leading-relaxed" key={index}>
                    <p className="font-semibold">{dateLabel} · {jiuJitsuFormats[format].name}</p>
                    <p className="text-muted">{[...new Set(actions.map(rollTechniqueResult))].join(" / ")}</p>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </div>
        {visible < techniques.length && (
          <button type="button" className="btn-ghost mt-2 min-h-11" onClick={() => setVisible(visible + pageSize)}>
            Show more techniques
          </button>
        )}
      </div>
    </section>
  );
}
