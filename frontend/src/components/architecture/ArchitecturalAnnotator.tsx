"use client";

import { ChevronLeft, ChevronRight, Layers } from "lucide-react";
import { useState } from "react";
import { ArchitecturalElementItem } from "@/lib/heritage-data";

interface ArchitecturalAnnotatorProps {
  title: string;
  plateNumber: string;
  variant: "temple" | "basilica" | "fort" | "excavation" | "house";
  elements: ArchitecturalElementItem[];
}

export function ArchitecturalAnnotator({
  title,
  plateNumber,
  variant,
  elements,
}: ArchitecturalAnnotatorProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const safeIndex = Math.min(activeIndex, Math.max(elements.length - 1, 0));
  const selected = elements[safeIndex];

  if (!selected) {
    return null;
  }

  return (
    <div className="grid border border-hairline bg-paper lg:grid-cols-12">
      {/* Interactive SVG Diagram with Hotspots */}
      <div className="relative flex flex-col border-b border-hairline bg-linen/50 lg:col-span-7 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between border-b border-hairline bg-paper px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
          <span>{plateNumber} • Interactive Structural Diagram</span>
          <span>Click numbered markers</span>
        </div>

        <div className="relative aspect-[16/10] w-full overflow-hidden p-6">
          <svg
            viewBox="0 0 320 200"
            className="h-full w-full text-forest/45"
            fill="none"
            aria-label={`${title} schematic architectural diagram`}
          >
            {/* Architectural drafting grid */}
            <path
              d="M20 175 H300 M40 20 V175 M280 20 V175 M20 35 H300"
              stroke="currentColor"
              strokeWidth="0.6"
              strokeDasharray="3 4"
            />
            {variant === "temple" && (
              <g stroke="currentColor" strokeWidth="1.3">
                <rect x="62" y="138" width="196" height="22" />
                <rect x="74" y="108" width="84" height="30" />
                <rect x="158" y="102" width="76" height="36" />
                <path d="M158 102 L172 72 H220 L234 102" />
                <path d="M178 72 L196 42 L214 72" />
                <line x1="94" y1="108" x2="94" y2="138" />
                <line x1="120" y1="108" x2="120" y2="138" />
              </g>
            )}
            {variant === "basilica" && (
              <g stroke="currentColor" strokeWidth="1.3">
                <rect x="52" y="90" width="60" height="75" />
                <rect x="112" y="60" width="116" height="105" />
                <path d="M132 60 C132 34, 208 34, 208 60" />
                <path d="M128 165 V125 C128 112, 148 112, 148 125 V165" />
                <path d="M160 165 V116 C160 100, 180 100, 180 116 V165" />
                <path d="M192 165 V125 C192 112, 212 112, 212 125 V165" />
                <circle cx="170" cy="82" r="10" />
              </g>
            )}
            {variant === "fort" && (
              <g stroke="currentColor" strokeWidth="1.3">
                <path d="M48 160 L72 108 H122 L134 90 H198 L210 108 H258 L274 160 Z" />
                <rect x="152" y="48" width="22" height="42" />
                <path d="M148 48 H178 L163 34 Z" />
                <rect x="132" y="128" width="68" height="24" strokeDasharray="3 2" />
              </g>
            )}
            {variant === "excavation" && (
              <g stroke="currentColor" strokeWidth="1.3">
                <rect x="65" y="72" width="190" height="82" />
                <path d="M65 102 H255 M65 128 H255" strokeDasharray="5 3" />
                <path d="M125 72 V154 M190 72 V154" strokeDasharray="2 3" />
                <rect x="92" y="110" width="38" height="18" />
                <rect x="152" y="130" width="44" height="16" />
              </g>
            )}
            {variant === "house" && (
              <g stroke="currentColor" strokeWidth="1.3">
                <path d="M44 96 L160 40 L276 96 Z" />
                <rect x="64" y="96" width="192" height="68" />
                <rect x="86" y="110" width="30" height="32" />
                <rect x="142" y="124" width="36" height="40" strokeDasharray="3 2" />
                <rect x="202" y="112" width="40" height="52" />
                <line x1="202" y1="142" x2="254" y2="142" />
              </g>
            )}
          </svg>

          {/* Interactive Hotspot Markers */}
          {elements.map((el, idx) => {
            const active = idx === safeIndex;
            return (
              <button
                key={el.elementName}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Inspect element ${idx + 1}: ${el.elementName}`}
                aria-pressed={active}
                style={{ left: `${el.annotationX}%`, top: `${el.annotationY}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full border-2 font-mono text-xs font-semibold shadow-sm transition-all ${
                  active
                    ? "scale-110 border-paper bg-terracotta text-paper ring-4 ring-terracotta/25"
                    : "border-paper bg-forest text-paper hover:scale-105 hover:bg-terracotta"
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Annotation Detail Panel */}
      <div className="flex flex-col justify-between gap-5 p-6 lg:col-span-5">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 border-b border-hairline pb-3">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.14em] text-terracotta">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              Element 0{safeIndex + 1} of 0{elements.length}
            </span>
            <span className="font-mono text-[11px] text-ink-muted">{selected.style}</span>
          </div>

          <h3 className="font-serif text-2xl font-semibold text-ink">{selected.elementName}</h3>
          <p className="font-mono text-xs text-forest">{selected.structuralRole}</p>
          <p className="text-sm leading-relaxed text-ink-muted">{selected.description}</p>

          <div className="flex flex-wrap gap-2 pt-1">
            {selected.materials.map((mat) => (
              <span
                key={mat}
                className="border border-hairline bg-ivory px-2.5 py-1 font-mono text-[11px] text-ink-muted"
              >
                {mat}
              </span>
            ))}
          </div>
        </div>

        {/* Element Selector & Prev/Next Controls */}
        <div className="flex flex-col gap-3 border-t border-hairline pt-4">
          <div className="flex flex-wrap gap-1.5">
            {elements.map((el, idx) => (
              <button
                key={el.elementName}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  idx === safeIndex
                    ? "border-forest bg-forest text-paper"
                    : "border-hairline bg-ivory text-ink-muted hover:border-forest"
                }`}
              >
                0{idx + 1}. {el.elementName.split(" ")[0]}
              </button>
            ))}
          </div>

          {elements.length > 1 ? (
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((prev) => (prev - 1 + elements.length) % elements.length)
                }
                className="inline-flex items-center gap-1 font-mono text-xs uppercase tracking-wider text-forest hover:text-terracotta"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                Previous
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => (prev + 1) % elements.length)}
                className="inline-flex items-center gap-1 font-mono text-xs uppercase tracking-wider text-forest hover:text-terracotta"
              >
                Next
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
