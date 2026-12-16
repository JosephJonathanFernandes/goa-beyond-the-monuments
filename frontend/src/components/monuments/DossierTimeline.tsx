"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState } from "react";

export interface TimelineEventItem {
  eraSlug: string;
  title: string;
  yearLabel: string;
  precision: "exact" | "circa" | "century" | "disputed" | "unknown";
  description: string;
}

interface DossierTimelineProps {
  events: TimelineEventItem[];
  eraTitles: Record<string, string>;
}

/**
 * Stepper over a dossier's dated events. The active event is highlighted;
 * every event remains reachable (and labelled) in the index row below.
 */
export function DossierTimeline({ events, eraTitles }: DossierTimelineProps) {
  const [index, setIndex] = useState(0);
  if (events.length === 0) return null;

  const active = events[Math.min(index, events.length - 1)];
  const atStart = index <= 0;
  const atEnd = index >= events.length - 1;

  function step(delta: number) {
    setIndex((prev) => Math.max(0, Math.min(events.length - 1, prev + delta)));
  }

  return (
    <div className="flex flex-col gap-5 border border-hairline bg-paper p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
          Event {index + 1} of {events.length}
        </p>
        <div className="flex items-center gap-2 print:hidden">
          <button
            type="button"
            onClick={() => step(-1)}
            disabled={atStart}
            aria-label="Previous event"
            className="inline-flex items-center gap-1.5 border border-hairline bg-ivory px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-forest transition-colors hover:border-forest disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Prev
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            disabled={atEnd}
            aria-label="Next event"
            className="inline-flex items-center gap-1.5 border border-forest/30 bg-ivory px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-forest transition-colors hover:bg-forest hover:text-paper disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <label className="sr-only" htmlFor="dossier-timeline-scrub">
        Scrub through this monument&apos;s timeline
      </label>
      <input
        id="dossier-timeline-scrub"
        type="range"
        min={0}
        max={events.length - 1}
        step={1}
        value={index}
        onChange={(e) => setIndex(Number(e.target.value))}
        className="w-full accent-[#a8422a] print:hidden"
      />

      <article
        key={`${active.yearLabel}-${active.title}`}
        aria-live="polite"
        className="flex flex-col gap-3 border-l-2 border-terracotta/70 pl-5"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-sm font-semibold uppercase tracking-[0.14em] text-terracotta">
            {active.yearLabel}
          </span>
          <span className="border border-hairline bg-ivory px-2 py-0.5 font-mono text-[10px] uppercase text-ink-muted">
            {active.precision}
          </span>
          <Link
            href={`/timelines#era-${active.eraSlug}`}
            className="font-mono text-[10px] uppercase tracking-[0.12em] text-forest hover:text-terracotta hover:underline"
          >
            {eraTitles[active.eraSlug] ?? active.eraSlug}
          </Link>
        </div>
        <h3 className="font-serif text-2xl font-semibold text-ink">{active.title}</h3>
        <p className="max-w-3xl text-base leading-relaxed text-ink-muted">
          {active.description}
        </p>
      </article>

      <ol className="flex flex-col border-t border-hairline" aria-label="All events in this timeline">
        {events.map((event, eventIndex) => {
          const isActive = eventIndex === index;
          return (
            <li key={`${event.yearLabel}-${event.title}-${eventIndex}`}>
              <button
                type="button"
                onClick={() => setIndex(eventIndex)}
                aria-current={isActive ? "true" : undefined}
                className={`flex w-full flex-wrap items-baseline gap-x-3 gap-y-0.5 border-b border-hairline px-3 py-2.5 text-left transition-colors ${
                  isActive ? "bg-forest/[0.06]" : "hover:bg-ivory"
                }`}
              >
                <span
                  className={`font-mono text-xs font-semibold uppercase tracking-[0.12em] ${
                    isActive ? "text-terracotta" : "text-ink-muted"
                  }`}
                >
                  {event.yearLabel}
                </span>
                <span
                  className={`font-serif text-base ${isActive ? "font-semibold text-ink" : "text-ink-muted"}`}
                >
                  {event.title}
                </span>
                <span className="ml-auto font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  {event.precision}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      {/* Print carries the full timeline, not just the active step. */}
      <div className="hidden flex-col gap-4 print:flex">
        {events.map((event) => (
          <div key={`print-${event.yearLabel}-${event.title}`} className="border-b border-hairline pb-3">
            <p className="font-mono text-xs uppercase tracking-[0.14em]">
              {event.yearLabel} · {event.precision}
            </p>
            <h3 className="mt-1 font-serif text-xl font-semibold">{event.title}</h3>
            <p className="mt-1 text-sm leading-relaxed">{event.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
