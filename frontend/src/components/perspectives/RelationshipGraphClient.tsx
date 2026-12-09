"use client";

import Link from "next/link";
import { ArrowRight, GitBranch, MapPin } from "lucide-react";
import { useMemo, useState } from "react";
import {
  BASELINE_MONUMENTS,
  MONUMENT_RELATIONS_GRAPH,
} from "@/lib/heritage-data";

// Normalized 0..100 graph positions matching Goa's north-south / coastal-inland geography
const NODE_POSITIONS: Record<string, { x: number; y: number }> = {
  "fort-aguada": { x: 16, y: 26 },
  "reis-magos-fort": { x: 30, y: 34 },
  "basilica-of-bom-jesus": { x: 46, y: 24 },
  "se-cathedral-old-goa": { x: 58, y: 16 },
  "safa-shahouri-masjid": { x: 64, y: 48 },
  "tambdi-surla-mahadeva-temple": { x: 84, y: 34 },
  "chandor-chandrapura-landscape": { x: 48, y: 74 },
  "usgalimal-rock-engravings": { x: 78, y: 78 },
};

export function RelationshipGraphClient() {
  const [selectedSlug, setSelectedSlug] = useState<string>("basilica-of-bom-jesus");

  const activeMonument =
    BASELINE_MONUMENTS.find((m) => m.slug === selectedSlug) ?? BASELINE_MONUMENTS[0];

  const connectedEdges = useMemo(() => {
    return MONUMENT_RELATIONS_GRAPH.filter(
      (e) => e.sourceSlug === selectedSlug || e.targetSlug === selectedSlug
    );
  }, [selectedSlug]);

  const connectedSlugs = useMemo(() => {
    const set = new Set<string>([selectedSlug]);
    connectedEdges.forEach((e) => {
      set.add(e.sourceSlug);
      set.add(e.targetSlug);
    });
    return set;
  }, [selectedSlug, connectedEdges]);

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <span className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta">
          Historical Relationships Network
        </span>
        <h2 className="font-serif text-3xl font-semibold text-ink">
          How Goa&apos;s Monuments Connect Across Time &amp; Geography
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-ink-muted">
          Select any monument node below to highlight evidence-backed river corridors,
          estuarine defense pairs, UNESCO precincts, and frontier contrasts.
        </p>
      </div>

      <div className="grid border border-hairline bg-paper lg:grid-cols-12">
        {/* Interactive Network Map */}
        <div className="relative border-b border-hairline bg-linen/45 p-6 lg:col-span-7 lg:border-b-0 lg:border-r">
          <div className="mb-3 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
            <span>Goa Heritage Connection Graph (8 Sites • 5 Edges)</span>
            <span>Relative Geographic Orientation</span>
          </div>

          <div className="relative h-[380px] w-full border border-hairline bg-paper/70">
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              {MONUMENT_RELATIONS_GRAPH.map((edge) => {
                const p1 = NODE_POSITIONS[edge.sourceSlug];
                const p2 = NODE_POSITIONS[edge.targetSlug];
                if (!p1 || !p2) return null;
                const isHighlighted =
                  edge.sourceSlug === selectedSlug || edge.targetSlug === selectedSlug;
                return (
                  <line
                    key={`${edge.sourceSlug}-${edge.targetSlug}`}
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke={isHighlighted ? "#A44E36" : "#DCD3C2"}
                    strokeWidth={isHighlighted ? 0.9 : 0.45}
                    strokeDasharray={isHighlighted ? undefined : "1.5 1.5"}
                  />
                );
              })}
            </svg>

            {BASELINE_MONUMENTS.map((m) => {
              const pos = NODE_POSITIONS[m.slug];
              if (!pos) return null;
              const isSelected = m.slug === selectedSlug;
              const isConnected = connectedSlugs.has(m.slug);
              return (
                <button
                  key={m.slug}
                  type="button"
                  onClick={() => setSelectedSlug(m.slug)}
                  style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                  aria-pressed={isSelected}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 border px-2.5 py-1 text-left font-mono text-[10px] leading-tight transition-all ${
                    isSelected
                      ? "z-20 border-terracotta bg-terracotta text-paper shadow-md ring-4 ring-terracotta/20"
                      : isConnected
                        ? "z-10 border-forest bg-forest text-paper"
                        : "border-hairline bg-paper text-ink-muted hover:border-forest hover:text-ink"
                  }`}
                >
                  {m.name.split(" (")[0]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Node Relationships Detail */}
        <div className="flex flex-col justify-between gap-5 p-6 lg:col-span-5">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2 border-b border-hairline pb-3">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.14em] text-forest">
                <GitBranch className="h-4 w-4 text-terracotta" aria-hidden="true" />
                {connectedEdges.length} Connected Corridor(s)
              </span>
              <span className="font-mono text-[11px] text-ink-muted">
                {activeMonument.taluka}
              </span>
            </div>

            <div>
              <h3 className="font-serif text-2xl font-semibold text-ink">
                {activeMonument.name}
              </h3>
              <p className="mt-1 font-mono text-xs text-terracotta">
                {activeMonument.periodLabel}
              </p>
            </div>

            {connectedEdges.length === 0 ? (
              <p className="text-sm text-ink-muted">
                No direct edge seeded for this node yet.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {connectedEdges.map((edge) => {
                  const otherSlug =
                    edge.sourceSlug === selectedSlug ? edge.targetSlug : edge.sourceSlug;
                  const other = BASELINE_MONUMENTS.find((m) => m.slug === otherSlug);
                  if (!other) return null;
                  return (
                    <div
                      key={`${edge.sourceSlug}-${edge.targetSlug}-${edge.relationshipType}`}
                      className="flex flex-col gap-1.5 border border-hairline bg-ivory p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-terracotta">
                          {edge.relationshipType}
                        </span>
                        {edge.evidenceClaimIdentifier ? (
                          <span className="font-mono text-[10px] text-forest">
                            Ref: {edge.evidenceClaimIdentifier}
                          </span>
                        ) : null}
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedSlug(other.slug)}
                        className="text-left font-serif text-lg font-semibold text-ink hover:text-terracotta hover:underline"
                      >
                        ↔ {other.name}
                      </button>
                      <p className="text-xs leading-relaxed text-ink-muted">
                        {edge.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4">
            <Link
              href={`/explore?site=${activeMonument.slug}`}
              className="inline-flex items-center gap-1.5 font-mono text-xs text-forest hover:underline"
            >
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              View on Map
            </Link>
            <Link
              href={`/monuments/${activeMonument.slug}`}
              className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.12em] text-terracotta hover:underline"
            >
              Open Monument Dossier
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
