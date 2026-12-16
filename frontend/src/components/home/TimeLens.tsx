"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import { useState } from "react";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import { BASELINE_MONUMENTS, HISTORICAL_ERAS } from "@/lib/heritage-data";

export function TimeLens() {
  const [activeIndex, setActiveIndex] = useState(1);
  const era = HISTORICAL_ERAS[activeIndex];
  const anchors = BASELINE_MONUMENTS.filter((m) =>
    m.events.some((event) => event.eraSlug === era.slug)
  );

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      {/* Era selector */}
      <div className="flex flex-col gap-5 lg:col-span-5">
        <div className="flex items-center justify-between">
          <p className="eyebrow text-terracotta">Select a stratum</p>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
            {String(activeIndex + 1).padStart(2, "0")} / {String(HISTORICAL_ERAS.length).padStart(2, "0")}
          </p>
        </div>

        <div className="flex flex-col border-t border-hairline">
          {HISTORICAL_ERAS.map((item, index) => {
            const active = index === activeIndex;
            return (
              <button
                key={item.slug}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-pressed={active}
                className={`group flex items-start gap-4 border-b border-hairline px-1 py-3.5 text-left transition-colors ${
                  active ? "bg-forest text-paper" : "hover:bg-linen/50"
                }`}
              >
                <span
                  className={`mt-1 font-mono text-[10px] tabular-nums tracking-widest ${
                    active ? "text-gold" : "text-terracotta"
                  }`}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="flex flex-col gap-0.5">
                  <span
                    className={`font-serif text-lg font-semibold leading-snug ${
                      active ? "text-paper" : "text-ink group-hover:text-terracotta"
                    }`}
                  >
                    {item.title}
                  </span>
                  <span
                    className={`font-mono text-[10px] uppercase tracking-[0.12em] ${
                      active ? "text-brass" : "text-ink-muted"
                    }`}
                  >
                    {item.span}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
            disabled={activeIndex === 0}
            className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted transition-colors hover:text-forest disabled:opacity-30"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Earlier
          </button>
          <button
            type="button"
            onClick={() =>
              setActiveIndex((prev) => Math.min(HISTORICAL_ERAS.length - 1, prev + 1))
            }
            disabled={activeIndex === HISTORICAL_ERAS.length - 1}
            className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted transition-colors hover:text-forest disabled:opacity-30"
          >
            Later <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Spotlight */}
      <div className="lg:col-span-7">
        <div
          key={era.slug}
          className="animate-rise flex h-full flex-col gap-6 border border-hairline bg-paper p-6 sm:p-8"
        >
          <div className="flex items-start justify-between gap-4">
            <span className="font-serif text-[clamp(3.5rem,7vw,5.5rem)] leading-none text-linen">
              {String(activeIndex + 1).padStart(2, "0")}
            </span>
            <EvidenceBadge status={era.status} />
          </div>

          <div>
            <p className="eyebrow text-terracotta">{era.span}</p>
            <h3 className="mt-2 font-serif text-3xl font-semibold leading-tight text-ink sm:text-4xl">
              {era.title}
            </h3>
          </div>

          <p className="text-[15px] leading-relaxed text-ink-muted">{era.summary}</p>

          <div className="border-l-2 border-gold/60 pl-4">
            <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink-muted">
              How we know
            </p>
            <p className="mt-1 font-mono text-[11px] leading-relaxed text-forest">
              {era.evidenceNote}
            </p>
          </div>

          <div className="mt-auto border-t border-hairline pt-5">
            <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink-muted">
              Anchor sites in this era
            </p>
            {anchors.length === 0 ? (
              <p className="mt-2 text-sm text-ink-muted">
                A pan-Goan institutional shift — no single monument anchors this period.
              </p>
            ) : (
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {anchors.map((monument) => (
                  <Link
                    key={monument.slug}
                    href={`/monuments/${monument.slug}`}
                    className="group flex items-center justify-between gap-2 border border-hairline bg-ivory px-3 py-2 transition-colors hover:border-forest"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-serif text-sm font-semibold text-ink">
                        {monument.name}
                      </span>
                      <span className="block font-mono text-[9px] uppercase tracking-[0.08em] text-ink-muted">
                        {monument.plateNumber}
                      </span>
                    </span>
                    <ArrowRight
                      className="h-3.5 w-3.5 shrink-0 text-terracotta transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <Link
                href="/timelines"
                className="link-underline font-mono text-[10px] uppercase tracking-[0.16em] text-forest"
              >
                Full timeline
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/explore"
                className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted hover:text-terracotta"
              >
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                See these places
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
