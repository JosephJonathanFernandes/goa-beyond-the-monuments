"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BASELINE_MONUMENTS, type BaselineMonument } from "@/lib/heritage-data";
import { referencedSources } from "@/lib/dossier-export";

type Layer = "related" | "sources" | "era";

const LAYERS: Array<{ id: Layer; label: string }> = [
  { id: "related", label: "Recorded links" },
  { id: "sources", label: "Shared sources" },
  { id: "era", label: "Shared era" },
];

function categoryColor(category: BaselineMonument["category"]): string {
  switch (category) {
    case "Temple":
      return "#a8422a";
    case "Church":
      return "#173a2b";
    case "Fort":
      return "#b89146";
    case "Mosque":
      return "#2f6b52";
    default:
      return "#5b5549";
  }
}

/** Project real coordinates into the SVG stage (385° rule: lon → x, lat → y). */
function project(monuments: BaselineMonument[]) {
  const W = 880;
  const H = 520;
  const PAD = 70;
  const lats = monuments.map((m) => m.latitude);
  const lons = monuments.map((m) => m.longitude);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLon = Math.min(...lons);
  const maxLon = Math.max(...lons);
  const x = (lon: number) =>
    PAD + ((lon - minLon) / Math.max(maxLon - minLon, 0.0001)) * (W - PAD * 2);
  const y = (lat: number) =>
    PAD + ((maxLat - lat) / Math.max(maxLat - minLat, 0.0001)) * (H - PAD * 2);
  return { W, H, x, y };
}

interface Edge {
  key: string;
  a: string;
  b: string;
  label: string;
}

function buildEdges(layer: Layer): Edge[] {
  const edges = new Map<string, Edge>();
  const add = (a: string, b: string, label: string) => {
    if (a === b) return;
    const key = [a, b].sort().join("|");
    if (!edges.has(key)) edges.set(key, { key, a, b, label });
  };

  if (layer === "related") {
    for (const m of BASELINE_MONUMENTS) {
      for (const rel of m.relatedMonuments) {
        add(m.slug, rel.relatedSlug, rel.relationshipType);
      }
    }
  } else if (layer === "era") {
    const byEra = new Map<string, BaselineMonument[]>();
    for (const m of BASELINE_MONUMENTS) {
      const list = byEra.get(m.eraTag) ?? [];
      list.push(m);
      byEra.set(m.eraTag, list);
    }
    for (const [era, list] of byEra) {
      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
          add(list[i].slug, list[j].slug, era);
        }
      }
    }
  } else {
    const bySource = new Map<string, BaselineMonument[]>();
    for (const m of BASELINE_MONUMENTS) {
      for (const source of referencedSources(m)) {
        const list = bySource.get(source.sourceCode) ?? [];
        list.push(m);
        bySource.set(source.sourceCode, list);
      }
    }
    for (const [code, list] of bySource) {
      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
          add(list[i].slug, list[j].slug, code);
        }
      }
    }
  }

  return [...edges.values()];
}

export function EvidenceNetwork() {
  const [layers, setLayers] = useState<Record<Layer, boolean>>({
    related: true,
    sources: false,
    era: false,
  });

  const stage = useMemo(() => project(BASELINE_MONUMENTS), []);
  const coords = useMemo(() => {
    const map = new Map<string, { cx: number; cy: number }>();
    for (const m of BASELINE_MONUMENTS) {
      map.set(m.slug, { cx: stage.x(m.longitude), cy: stage.y(m.latitude) });
    }
    return map;
  }, [stage]);

  const visibleEdges = useMemo(
    () =>
      (Object.keys(layers) as Layer[])
        .filter((layer) => layers[layer])
        .flatMap((layer) => buildEdges(layer).map((edge) => ({ ...edge, layer }))),
    [layers]
  );

  const bySlug = useMemo(() => {
    const map = new Map<string, BaselineMonument>();
    for (const m of BASELINE_MONUMENTS) map.set(m.slug, m);
    return map;
  }, []);

  function toggle(layer: Layer) {
    setLayers((prev) => ({ ...prev, [layer]: !prev[layer] }));
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Network layers">
        {LAYERS.map((layer) => {
          const active = layers[layer.id];
          return (
            <button
              key={layer.id}
              type="button"
              onClick={() => toggle(layer.id)}
              aria-pressed={active}
              className={`border px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
                active
                  ? "border-forest bg-forest text-paper"
                  : "border-hairline bg-ivory text-ink-muted hover:border-forest hover:text-ink"
              }`}
            >
              {layer.label}
            </button>
          );
        })}
        <span aria-live="polite" className="ml-auto font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
          {visibleEdges.length} connections · nodes placed by real coordinates
        </span>
      </div>

      <div className="overflow-x-auto border border-hairline bg-paper">
        <svg
          viewBox={`0 0 ${stage.W} ${stage.H}`}
          role="img"
          aria-label="Network graph of monuments placed by their real coordinates, connected by the selected evidence layers"
          className="min-w-[640px] w-full"
        >
          {visibleEdges.map((edge) => {
            const a = coords.get(edge.a);
            const b = coords.get(edge.b);
            if (!a || !b) return null;
            const stroke =
              edge.layer === "related"
                ? "#a8422a"
                : edge.layer === "sources"
                  ? "#173a2b"
                  : "#b89146";
            return (
              <line
                key={`${edge.layer}-${edge.key}`}
                x1={a.cx}
                y1={a.cy}
                x2={b.cx}
                y2={b.cy}
                stroke={stroke}
                strokeWidth={edge.layer === "related" ? 2 : 1.4}
                strokeOpacity={edge.layer === "related" ? 0.8 : 0.5}
                strokeDasharray={edge.layer === "era" ? "5 5" : undefined}
              >
                <title>
                  {bySlug.get(edge.a)?.name} ↔ {bySlug.get(edge.b)?.name} — {edge.label}
                </title>
              </line>
            );
          })}

          {BASELINE_MONUMENTS.map((m) => {
            const pos = coords.get(m.slug) ?? { cx: 0, cy: 0 };
            const r = 11 + m.claims.length * 1.6;
            return (
              <g key={m.slug}>
                <a href={`/monuments/${m.slug}`}>
                  <title>
                    {m.name} ({m.plateNumber}) — {m.claims.length} claims recorded
                  </title>
                  <circle
                    cx={pos.cx}
                    cy={pos.cy}
                    r={r}
                    fill={categoryColor(m.category)}
                    fillOpacity={0.9}
                    stroke="#fbf8f1"
                    strokeWidth={2}
                  />
                  <text
                    x={pos.cx}
                    y={pos.cy}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#fbf8f1"
                    fontSize={11}
                    fontFamily="Georgia, serif"
                    fontStyle="italic"
                    pointerEvents="none"
                  >
                    {m.plateNumber.replace("PLATE ", "")}
                  </text>
                </a>
                <text
                  x={pos.cx}
                  y={pos.cy + r + 16}
                  textAnchor="middle"
                  fontSize={12}
                  fill="#181510"
                  fontFamily="Georgia, serif"
                >
                  {m.name.replace("Monument", "").split(" ").slice(0, 3).join(" ")}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-5 bg-terracotta" aria-hidden="true" /> Recorded links
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-5 bg-forest" aria-hidden="true" /> Shared source
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-0 w-5 border-t-2 border-dashed border-gold" aria-hidden="true" /> Shared era
        </span>
        <span>Node size = claims recorded</span>
      </div>

      <details className="border border-hairline bg-paper p-5">
        <summary className="cursor-pointer font-mono text-[11px] uppercase tracking-[0.14em] text-forest">
          Connections as a list ({visibleEdges.length})
        </summary>
        {visibleEdges.length === 0 ? (
          <p className="mt-3 text-sm text-ink-muted">No layers selected.</p>
        ) : (
          <ul className="mt-3 grid gap-1.5 text-sm sm:grid-cols-2">
            {visibleEdges.map((edge) => (
              <li key={`${edge.layer}-${edge.key}`} className="text-ink-muted">
                <Link href={`/monuments/${edge.a}`} className="font-semibold text-ink hover:text-terracotta hover:underline">
                  {bySlug.get(edge.a)?.name}
                </Link>{" "}
                ↔{" "}
                <Link href={`/monuments/${edge.b}`} className="font-semibold text-ink hover:text-terracotta hover:underline">
                  {bySlug.get(edge.b)?.name}
                </Link>{" "}
                <span className="font-mono text-[10px] uppercase tracking-wider text-terracotta">
                  {edge.label}
                </span>
              </li>
            ))}
          </ul>
        )}
      </details>
    </div>
  );
}
