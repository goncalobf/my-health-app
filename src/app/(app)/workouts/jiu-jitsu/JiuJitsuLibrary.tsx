"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CalendarPlus, ChevronDown, Mic, Search, Sparkles } from "lucide-react";
import LogPastActivityModal from "@/components/LogPastActivityModal";
import { JIU_JITSU } from "@/lib/jiu-jitsu";
import {
  jiuJitsuFormats,
  jiuJitsuLevels,
  jiuJitsuCategories,
  filterJiuJitsuTechniques,
  jiuJitsuFilterQuery,
  parseJiuJitsuFilters,
  type JiuJitsuFilters,
} from "@/lib/jiu-jitsu-curriculum";
import TechniqueCard from "./TechniqueCard";

const formats = ["gi", "no-gi"] as const;
const practiceLevels = ["Beginner", "Intermediate", "Advanced"] as const;
const levels = ["All", ...practiceLevels] as const;

export default function JiuJitsuLibrary() {
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState(() => parseJiuJitsuFilters(Object.fromEntries(searchParams)));
  const [logging, setLogging] = useState(false);
  const { format, level, category, search } = filters;
  const techniques = filterJiuJitsuTechniques(filters);
  const update = (change: Partial<JiuJitsuFilters>) => setFilters((current) => ({ ...current, ...change }));

  useEffect(() => {
    window.history.replaceState(null, "", `${window.location.pathname}${jiuJitsuFilterQuery(filters)}`);
  }, [filters]);

  const groups = (level === "All" ? practiceLevels : [level])
    .map((practiceLevel) => ({
      practiceLevel,
      techniques: techniques.filter((technique) => technique.level === practiceLevel),
    }))
    .filter((group) => group.techniques.length > 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-ghost min-h-11 flex-1 whitespace-nowrap px-3" onClick={() => setLogging(true)}>
          <CalendarPlus size={17} aria-hidden="true" /> Log session
        </button>
        <Link
          className="btn-ghost min-h-11 flex-1 whitespace-nowrap px-3"
          href={{ pathname: "/coach", query: { format } }}
          prefetch={false}
        >
          <Sparkles size={17} aria-hidden="true" /> Ask Coach
        </Link>
      </div>
      <Link
        href={{ pathname: "/workouts/jiu-jitsu/journal", query: { format, level: level === "All" ? undefined : level } }}
        className="card surface-link flex min-h-16 items-center gap-3 p-4"
        prefetch={false}
      >
        <Mic className="shrink-0 text-accent" size={21} aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-extrabold">Roll journal</span>
          <span className="mt-0.5 block text-xs text-muted">Talk through a roll and get a drill for your next class.</span>
        </span>
      </Link>
      {logging && <LogPastActivityModal initialType={JIU_JITSU} onClose={() => setLogging(false)} />}

      <section className="card space-y-4 p-3 min-[375px]:p-4" aria-label="Technique filters">
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Training format">
          {formats.map((item) => (
            <button
              key={item}
              type="button"
              className={`${format === item ? "btn-primary" : "btn-ghost"} min-h-11`}
              aria-pressed={format === item}
              onClick={() => update({ format: item })}
            >
              {jiuJitsuFormats[item].name}
            </button>
          ))}
        </div>
        <p className="text-sm leading-relaxed text-muted">{jiuJitsuFormats[format].focus}</p>

        <div>
          <p className="label mb-2">Practice level</p>
          <div className="grid grid-cols-2 gap-2 min-[540px]:grid-cols-4" role="group" aria-label="Practice level">
            {levels.map((item) => (
              <button
                key={item}
                type="button"
                className={`btn-ghost min-h-11 px-2 text-sm ${level === item ? "border-accent/70 bg-accent-soft text-accent" : ""}`}
                aria-pressed={level === item}
                onClick={() => update({ level: item })}
              >
                {item === "All" ? "All levels" : item}
              </button>
            ))}
          </div>
        </div>

        <label className="block">
          <span className="label mb-2 block">Skill area</span>
          <span className="relative block">
            <select
              className="input pr-10"
              value={category}
              onChange={(event) => update({ category: jiuJitsuCategories.find((item) => item === event.target.value) ?? "All" })}
            >
              <option value="All">All areas</option>
              {jiuJitsuCategories.map((item) => <option key={item}>{item}</option>)}
            </select>
            <ChevronDown size={17} aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
          </span>
        </label>

        <div className="relative">
          <Search size={17} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            aria-label="Search by technique or position"
            className="input pl-9"
            type="search"
            placeholder="Search techniques or positions…"
            value={search}
            onChange={(event) => update({ search: event.target.value })}
          />
        </div>
      </section>

      <section aria-labelledby="techniques-heading">
        <div className="mb-3 flex items-baseline justify-between gap-2">
          <h2 id="techniques-heading" className="font-display text-2xl">Techniques</h2>
          <p className="text-xs text-muted">
            {techniques.length} {techniques.length === 1 ? "technique" : "techniques"}
          </p>
        </div>
        {groups.length ? (
          <div className="space-y-6">
            {groups.map(({ practiceLevel, techniques }) => (
              <section key={practiceLevel} aria-labelledby={`practice-${practiceLevel.toLowerCase()}`}>
                <div className="mb-3 border-l-2 border-accent/70 pl-3">
                  <h3 id={`practice-${practiceLevel.toLowerCase()}`} className="font-extrabold">
                    {practiceLevel} <span className="ml-1 text-sm font-medium text-muted">· {techniques.length}</span>
                  </h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted">{jiuJitsuLevels[practiceLevel]}</p>
                </div>
                <ul className="space-y-2">
                  {techniques.map((technique) => (
                    <li key={`${format}:${technique.id}`}>
                      <TechniqueCard technique={technique} format={format} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          <div className="card space-y-3 p-4">
            <p className="text-sm text-muted">No techniques match these filters.</p>
            <button type="button" className="btn-ghost min-h-11" onClick={() => update({ search: "", category: "All", level: "All" })}>
              Clear filters
            </button>
          </div>
        )}
      </section>

      <p className="border-t border-border pt-4 text-xs leading-relaxed text-muted">
        Use the levels to choose what to practice and follow your academy’s promotion criteria. Drill with a willing partner under your instructor’s guidance.
        Tap early and release immediately on a tap. Check your event’s rules before competing.{" "}
        <a className="font-semibold text-accent underline" href="https://ibjjf.com/books-videos" target="_blank" rel="noopener noreferrer">IBJJF rules</a>
      </p>
    </div>
  );
}
