"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarPlus, ChevronDown, Play, Search, Sparkles, X } from "lucide-react";
import LogPastActivityModal from "@/components/LogPastActivityModal";
import { JIU_JITSU } from "@/lib/jiu-jitsu";
import {
  jiuJitsuFormats,
  jiuJitsuLevels,
  jiuJitsuCategories,
  filterJiuJitsuTechniques,
  type JiuJitsuCategory,
  type JiuJitsuFormat,
  type JiuJitsuLevel,
  type JiuJitsuTechnique,
} from "@/lib/jiu-jitsu-curriculum";

const formats = ["gi", "no-gi"] as const;
const practiceLevels = ["Beginner", "Intermediate", "Advanced"] as const;
const levels = ["All", ...practiceLevels] as const;

export default function JiuJitsuLibrary() {
  const [format, setFormat] = useState<JiuJitsuFormat>("gi");
  const [level, setLevel] = useState<JiuJitsuLevel | "All">("All");
  const [category, setCategory] = useState<JiuJitsuCategory | "All">("All");
  const [search, setSearch] = useState("");
  const [logging, setLogging] = useState(false);
  const techniques = filterJiuJitsuTechniques({ format, level, category, search });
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
      {logging && <LogPastActivityModal initialType={JIU_JITSU} onClose={() => setLogging(false)} />}

      <section className="card space-y-4 p-3 min-[375px]:p-4" aria-label="Technique filters">
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Training format">
          {formats.map((item) => (
            <button
              key={item}
              type="button"
              className={`${format === item ? "btn-primary" : "btn-ghost"} min-h-11`}
              aria-pressed={format === item}
              onClick={() => setFormat(item)}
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
                onClick={() => setLevel(item)}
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
              onChange={(event) => setCategory(jiuJitsuCategories.find((item) => item === event.target.value) ?? "All")}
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
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </section>

      <section aria-labelledby="techniques-heading">
        <div className="mb-3 flex items-baseline justify-between gap-2">
          <h2 id="techniques-heading" className="font-display text-2xl">Techniques</h2>
          <p role="status" className="text-xs text-muted">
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
            <button type="button" className="btn-ghost min-h-11" onClick={() => {
              setSearch("");
              setCategory("All");
              setLevel("All");
            }}>Clear filters</button>
          </div>
        )}
      </section>

      <p className="border-t border-border pt-4 text-xs leading-relaxed text-muted">
        Use the levels to choose what to practice and follow your academy’s promotion criteria. Drill with a willing partner under your instructor’s guidance.
        Tap early and release immediately on a tap. Check your event’s rules before competing.{" "}
        <a className="font-semibold text-accent underline" href="https://ibjjf.com/books-videos">IBJJF rules</a>
      </p>
    </div>
  );
}

function TechniqueCard({ technique, format }: {
  technique: JiuJitsuTechnique;
  format: JiuJitsuFormat;
}) {
  const [showVideo, setShowVideo] = useState(false);
  const demonstrationId = useId();
  const demo = technique.demonstrations[format];

  return (
    <details className="card group" onToggle={(event) => {
      if (!event.currentTarget.open) setShowVideo(false);
    }}>
      <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 rounded-[1.25rem] px-4 py-3.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-extrabold">{technique.name}</span>
          <span className="mt-0.5 block text-xs text-muted">
            {technique.position}
          </span>
        </span>
        <ChevronDown size={18} aria-hidden="true" className="shrink-0 text-muted group-open:rotate-180" />
      </summary>
      <div className="space-y-4 border-t border-border p-4 text-sm leading-relaxed">
        {demo && (
          <div className="space-y-3">
            <button
              type="button"
              className="btn-ghost w-full border-accent/50 bg-accent-soft text-accent hover:bg-accent-soft"
              aria-expanded={showVideo}
              aria-controls={demonstrationId}
              onClick={() => setShowVideo(!showVideo)}
            >
              {showVideo ? <X size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
              {showVideo ? "Hide demonstration" : "Watch demonstration"}
            </button>
            <div id={demonstrationId} hidden={!showVideo} className="space-y-1.5">
              {showVideo && (
                <>
                  <iframe
                    className="block aspect-video min-h-[200px] w-full rounded-xl bg-black"
                    src={`https://www.youtube-nocookie.com/embed/${demo.videoId}${demo.startSeconds ? `?start=${demo.startSeconds}` : ""}`}
                    title={`${technique.name} demonstration in ${jiuJitsuFormats[format].name}`}
                    referrerPolicy="strict-origin-when-cross-origin"
                    allow="encrypted-media; picture-in-picture; fullscreen"
                    allowFullScreen
                  />
                  <div className="flex flex-wrap items-center justify-between gap-x-3 text-xs">
                    <p className="text-muted">{demo.credit}</p>
                    <a
                      className="inline-flex min-h-11 items-center gap-1 font-bold text-accent hover:underline"
                      href={`https://www.youtube.com/watch?v=${demo.videoId}${demo.startSeconds ? `&t=${demo.startSeconds}s` : ""}`}
                      target="_blank"
                      rel="noopener"
                    >
                      Watch on YouTube <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
        <div>
          <p className="label mb-1.5">Key cues</p>
          <ul className="list-disc space-y-1 pl-5 marker:text-accent">
            {technique.cues.map((cue) => <li key={cue}>{cue}</li>)}
          </ul>
        </div>
        <dl className="space-y-4">
          <div className="rounded-xl bg-surface-2 p-3">
            <dt className="label mb-1">Rolling example</dt>
            <dd>{technique.example}</dd>
          </div>
          <div>
            <dt className="label mb-1">Partner drill</dt>
            <dd>{technique.drill}</dd>
          </div>
          <div>
            <dt className="label mb-1">Mastery checkpoint</dt>
            <dd>{technique.checkpoint}</dd>
          </div>
        </dl>
        <Link
          href={{ pathname: "/coach", query: { format, technique: technique.id } }}
          className="btn-ghost min-h-11 text-left"
          prefetch={false}
        >
          <Sparkles size={17} aria-hidden="true" /> Ask Coach about this technique
        </Link>
      </div>
    </details>
  );
}
