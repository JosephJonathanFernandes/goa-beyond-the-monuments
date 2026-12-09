"use client";

import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { useState } from "react";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import { BASELINE_MONUMENTS, HISTORICAL_ERAS } from "@/lib/heritage-data";

export function CinematicTimelineClient() {
  const [activeIndex, setActiveIndex] = useState(0);
  const era = HISTORICAL_ERAS[activeIndex] ?? HISTORICAL_ERAS[0];

  const matchingMonuments = BASELINE_MONUMENTS.filter((m) =>
    m.events.some((ev) => ev.eraSlug === era.slug)
  );

  return (
    <section className="flex flex-col gap-6 border border-hairline bg-forest p-6 text-ivory sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-gold">
            Interactive Chronological Scrubber
          </span>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-paper">
            Travel Across Goa&apos;s Six Historical Eras
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
            disabled={activeIndex === 0}
            aria-label="Previous historical era"
            className="border border-paper/25 p-2 text-paper hover:border-gold disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="font-mono text-xs text-gold">
            ERA 0{activeIndex + 1} / 0{HISTORICAL_ERAS.length}
          </span>
          <button
            type="button"
            onClick={() =>
              setActiveIndex((prev) => Math.min(HISTORICAL_ERAS.length - 1, prev + 1))
            }
            disabled={activeIndex === HISTORICAL_ERAS.length - 1}
            aria-label="Next historical era"
            className="border border-paper/25 p-2 text-paper hover:border-gold disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Era Jump Rail + Range Scrubber */}
      <div className="flex flex-col gap-3">
        <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {HISTORICAL_ERAS.map((item, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={item.slug}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`border px-3 py-2.5 text-left transition-colors ${
                  active
                    ? "border-gold bg-gold text-forest-deep"
                    : "border-paper/20 bg-forest-deep/60 text-ivory/80 hover:border-gold/60"
                }`}
              >
                <span className="block font-mono text-[10px] uppercase tracking-wider">
                  0{idx + 1} • {item.span.split(" ")[0]}
                </span>
                <span className="mt-0.5 block truncate font-serif text-sm font-semibold">
                  {item.title}
                </span>
              </button>
            );
          })}
        </div>

        <label className="flex items-center gap-3 pt-1">
          <span className="sr-only">Scrub through Goa historical eras</span>
          <input
            type="range"
            min={0}
            max={HISTORICAL_ERAS.length - 1}
            value={activeIndex}
            onChange={(e) => setActiveIndex(Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer accent-gold"
          />
        </label>
      </div>

      {/* Active Era Spotlight */}
      <article className="grid gap-6 border border-paper/15 bg-forest-deep/80 p-6 lg:grid-cols-12">
        <div className="flex flex-col gap-3 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs uppercase tracking-[0.16em] text-gold">
              {era.span}
            </span>
            <EvidenceBadge status={era.status} />
          </div>
          <h3 className="font-serif text-3xl font-semibold text-paper">{era.title}</h3>
          <p className="text-base leading-relaxed text-ivory/85">{era.summary}</p>
          <p className="border-t border-paper/15 pt-3 font-mono text-xs text-gold/90">
            Evidence basis: {era.evidenceNote}
          </p>
        </div>

        <div className="flex flex-col gap-3 border-t border-paper/15 pt-5 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-gold">
            Anchor Sites With Dated Events ({matchingMonuments.length})
          </span>
          {matchingMonuments.length === 0 ? (
            <p className="text-sm text-ivory/75">
              This era reflects pan-Goan institutional and conservation milestones across the
              entire monument corpus.
            </p>
          ) : (
            <div className="flex flex-col gap-2.5">
              {matchingMonuments.map((m) => (
                <div
                  key={m.slug}
                  className="flex items-center justify-between gap-3 border border-paper/15 bg-forest/70 p-3"
                >
                  <div>
                    <p className="font-serif text-lg font-semibold text-paper">{m.name}</p>
                    <p className="font-mono text-[11px] text-ivory/70">{m.periodLabel}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/explore?site=${m.slug}`}
                      aria-label={`Locate ${m.name} on map`}
                      className="border border-paper/20 p-1.5 text-gold hover:border-gold"
                    >
                      <MapPin className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      href={`/monuments/${m.slug}`}
                      aria-label={`Open ${m.name} dossier`}
                      className="border border-gold/40 p-1.5 text-gold hover:bg-gold hover:text-forest-deep"
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </article>
    </section>
  );
}
