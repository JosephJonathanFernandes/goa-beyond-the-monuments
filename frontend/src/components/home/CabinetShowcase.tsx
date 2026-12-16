"use client";

import Link from "next/link";
import { ArrowRight, MapPin, Shuffle } from "lucide-react";
import { useMemo, useState } from "react";
import { ArchivalFrame } from "@/components/ui/ArchivalFrame";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import { BASELINE_MONUMENTS } from "@/lib/heritage-data";

function frameVariant(category: string): "temple" | "basilica" | "fort" | "excavation" {
  switch (category) {
    case "Temple":
      return "temple";
    case "Fort":
      return "fort";
    case "Archaeological Site":
      return "excavation";
    default:
      return "basilica";
  }
}

export function CabinetShowcase() {
  const [activeSlug, setActiveSlug] = useState(BASELINE_MONUMENTS[0].slug);
  const active = useMemo(
    () => BASELINE_MONUMENTS.find((m) => m.slug === activeSlug) ?? BASELINE_MONUMENTS[0],
    [activeSlug]
  );

  function shuffle() {
    const pool = BASELINE_MONUMENTS.filter((m) => m.slug !== activeSlug);
    const next = pool[Math.floor(Math.random() * pool.length)];
    if (next) setActiveSlug(next.slug);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
      {/* Index rail */}
      <div className="flex flex-col lg:col-span-4">
        <div className="flex items-center justify-between border-b border-paper/15 pb-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
            Index of plates
          </span>
          <button
            type="button"
            onClick={shuffle}
            className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-shell/60 transition-colors hover:text-gold"
          >
            <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
            Shuffle
          </button>
        </div>

        <div
          className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 py-3 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:px-0 lg:py-0"
          aria-label="Monument plates"
        >
          {BASELINE_MONUMENTS.map((monument, index) => {
            const selected = monument.slug === activeSlug;
            return (
              <button
                key={monument.slug}
                type="button"
                aria-pressed={selected}
                onClick={() => setActiveSlug(monument.slug)}
                className={`group flex min-w-[15rem] flex-col gap-1 border border-transparent px-3 py-3 text-left transition-all lg:min-w-0 lg:border-x-0 lg:border-t-0 lg:border-b lg:border-b-paper/10 lg:px-0 ${
                  selected
                    ? "border-gold/60 bg-forest/70 lg:bg-transparent"
                    : "hover:bg-paper/5"
                }`}
              >
                <span className="flex items-baseline gap-3">
                  <span
                    className={`font-mono text-[10px] tabular-nums tracking-widest ${
                      selected ? "text-gold" : "text-shell/40"
                    }`}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={`font-serif text-lg font-semibold leading-snug transition-colors ${
                      selected ? "text-paper" : "text-shell/70 group-hover:text-paper"
                    }`}
                  >
                    {monument.name}
                  </span>
                </span>
                <span
                  className={`pl-7 font-mono text-[9px] uppercase tracking-[0.14em] ${
                    selected ? "text-brass" : "text-shell/40"
                  }`}
                >
                  {monument.category} · {monument.taluka}
                </span>
              </button>
            );
          })}
        </div>

        <Link
          href="/monuments"
          className="mt-4 hidden items-center gap-2 border border-paper/20 px-4 py-3 font-mono text-[10px] uppercase tracking-[0.16em] text-shell/70 transition-colors hover:border-gold hover:text-gold lg:inline-flex"
        >
          Open the full directory
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* Active plate */}
      <div className="lg:col-span-8">
        <div key={active.slug} className="animate-rise grid gap-6 md:grid-cols-12 md:items-start">
          <div className="md:col-span-7">
            <ArchivalFrame
              plateNumber={active.plateNumber}
              title={active.name}
              caption={active.archivalVisualLabel}
              coordinates={active.coordinatesLabel}
              variant={frameVariant(active.category)}
            />
          </div>

          <div className="flex flex-col gap-4 md:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold">
                {active.eraTag} · {active.region}
              </span>
              <EvidenceBadge status={active.verificationStatus} />
            </div>

            <h3 className="font-serif text-3xl font-semibold leading-tight text-paper sm:text-4xl">
              {active.name}
            </h3>

            <p className="font-mono text-[11px] leading-relaxed text-brass">
              {active.periodLabel}
            </p>

            <p className="text-sm leading-relaxed text-shell/75">{active.summary}</p>

            <div className="flex flex-wrap gap-1.5">
              {active.primaryMaterials.map((material) => (
                <span
                  key={material}
                  className="border border-paper/15 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.08em] text-shell/60"
                >
                  {material}
                </span>
              ))}
            </div>

            <div className="mt-1 flex flex-col gap-2 border-t border-paper/15 pt-4">
              <Link
                href={`/monuments/${active.slug}`}
                className="inline-flex items-center justify-between gap-3 border border-gold/60 bg-gold/10 px-4 py-3 font-mono text-[10px] uppercase tracking-[0.16em] text-gold transition-colors hover:bg-gold hover:text-forest-void"
              >
                Read the dossier
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href={`/explore?site=${active.slug}`}
                className="inline-flex items-center gap-2 px-1 font-mono text-[10px] uppercase tracking-[0.14em] text-shell/55 transition-colors hover:text-gold"
              >
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                Locate on the heritage map
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
