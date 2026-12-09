"use client";

import { useState } from "react";
import { ArchitecturalAnnotator } from "@/components/architecture/ArchitecturalAnnotator";
import { ARCHITECTURAL_TYPOLOGY_STUDIES } from "@/lib/heritage-data";

export function ArchitectureExplorerClient() {
  const [selectedId, setSelectedId] = useState(ARCHITECTURAL_TYPOLOGY_STUDIES[0].id);

  const study =
    ARCHITECTURAL_TYPOLOGY_STUDIES.find((s) => s.id === selectedId) ??
    ARCHITECTURAL_TYPOLOGY_STUDIES[0];

  return (
    <div className="flex flex-col gap-10">
      {/* Typology Selector Tabs */}
      <div
        role="tablist"
        aria-label="Goan architectural typologies"
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        {ARCHITECTURAL_TYPOLOGY_STUDIES.map((item) => {
          const active = item.id === study.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedId(item.id)}
              className={`flex flex-col items-start gap-1 border p-4 text-left transition-colors ${
                active
                  ? "border-forest bg-forest text-paper"
                  : "border-hairline bg-paper text-ink hover:border-forest"
              }`}
            >
              <span
                className={`font-mono text-[10px] uppercase tracking-[0.14em] ${
                  active ? "text-gold" : "text-terracotta"
                }`}
              >
                {item.plate}
              </span>
              <span className="font-serif text-lg font-semibold leading-snug">
                {item.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Overview Header */}
      <div className="flex flex-col gap-3 border border-hairline bg-paper p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-terracotta">
            {study.eraSummary}
          </span>
          <span className="font-mono text-xs text-forest">{study.materialsSummary}</span>
        </div>
        <h2 className="font-serif text-3xl font-semibold text-ink">{study.title}</h2>
        <p className="max-w-3xl text-base leading-relaxed text-ink-muted">{study.overview}</p>
      </div>

      {/* Interactive Diagram + Hotspots */}
      <ArchitecturalAnnotator
        key={study.id}
        title={study.title}
        plateNumber={study.plate}
        variant={study.variant}
        elements={study.elements}
      />

      {/* Material Comparison Table */}
      <section className="flex flex-col gap-4">
        <h2 className="font-serif text-2xl font-semibold text-ink">
          Material &amp; Climatic Adaptation Comparison
        </h2>
        <div className="overflow-x-auto border border-hairline bg-paper">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-hairline bg-linen/70 font-mono text-xs uppercase tracking-[0.12em] text-forest">
                <th className="p-4">Material</th>
                <th className="p-4">Primary Use</th>
                <th className="p-4">Monsoon &amp; Structural Behavior</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline text-ink-muted">
              <tr>
                <td className="p-4 font-semibold text-ink">Chlorite-Schist / Basalt</td>
                <td className="p-4">Kadamba–Yadava temples &amp; sculpted church portals</td>
                <td className="p-4">
                  Dense non-porous stone permitting crisp carving and mortarless interlocking joinery.
                </td>
              </tr>
              <tr>
                <td className="p-4 font-semibold text-ink">Quarried Laterite</td>
                <td className="p-4">Forts, church vaults, retaining walls, vernacular homes</td>
                <td className="p-4">
                  Soft when cut from quarries and hardens on air exposure; traditionally shielded with breathable lime plaster.
                </td>
              </tr>
              <tr>
                <td className="p-4 font-semibold text-ink">Shell-Lime Plaster</td>
                <td className="p-4">Protective wall coat, vaulted cistern linings</td>
                <td className="p-4">
                  Prevents rainwater seepage into porous laterite while allowing trapped humidity to evaporate.
                </td>
              </tr>
              <tr>
                <td className="p-4 font-semibold text-ink">Karepan (Oyster Shell)</td>
                <td className="p-4">Domestic window panes in Goan heritage houses</td>
                <td className="p-4">
                  Translucent coastal bivalve shell diffusing harsh sunlight without trapping interior heat.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
