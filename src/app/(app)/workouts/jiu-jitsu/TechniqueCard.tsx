"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, Play, Sparkles, X } from "lucide-react";
import { jiuJitsuDemonstration, type JiuJitsuFormat, type JiuJitsuTechnique } from "@/lib/jiu-jitsu-curriculum";

export default function TechniqueCard({ technique, format }: {
  technique: JiuJitsuTechnique;
  format: JiuJitsuFormat;
}) {
  const [showVideo, setShowVideo] = useState(false);
  const demonstrationId = useId();
  const demo = jiuJitsuDemonstration(technique, format);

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
                    src={`https://www.youtube-nocookie.com/embed/${demo.videoId}?autoplay=1&playsinline=1${demo.startSeconds ? `&start=${demo.startSeconds}` : ""}`}
                    title={`${technique.name} demonstration`}
                    referrerPolicy="strict-origin-when-cross-origin"
                    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                    allowFullScreen
                  />
                  <div className="flex flex-wrap items-center justify-between gap-x-3 text-xs">
                    <p className="text-muted">
                      {demo.credit}
                      {demo.format !== format && " · Applies to Gi and No-Gi"}
                    </p>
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
