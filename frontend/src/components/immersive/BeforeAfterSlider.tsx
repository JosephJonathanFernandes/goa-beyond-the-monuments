"use client";

import { MoveHorizontal } from "lucide-react";
import { useState } from "react";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import { BeforeAfterComparison } from "@/lib/heritage-data";

function ComparisonPlateSvg({
  variant,
  state,
}: {
  variant: BeforeAfterComparison["variant"];
  state: "before" | "after";
}) {
  if (variant === "basilica_plaster") {
    const isPlastered = state === "before";
    return (
      <svg viewBox="0 0 360 220" className="h-full w-full" aria-hidden="true">
        <rect
          width="360"
          height="220"
          fill={isPlastered ? "#EDE6D6" : "#E5D5C8"}
        />
        <path
          d="M20 195 H340"
          stroke="#57524A"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        {/* Nave & Facade */}
        <rect
          x="55"
          y="96"
          width="75"
          height="99"
          fill={isPlastered ? "#FBF9F4" : "#A44E36"}
          stroke="#1C1A17"
          strokeWidth="1.2"
        />
        <rect
          x="130"
          y="58"
          width="140"
          height="137"
          fill={isPlastered ? "#FBF9F4" : "#8E412C"}
          stroke="#1C1A17"
          strokeWidth="1.2"
        />
        {/* Masonry joints visible only when plaster stripped */}
        {!isPlastered ? (
          <g stroke="#FBF9F4" strokeOpacity="0.45" strokeWidth="0.7">
            <path d="M55 116 H130 M55 136 H130 M55 156 H130 M55 176 H130" />
            <path d="M130 80 H270 M130 105 H270 M130 130 H270 M130 155 H270" />
          </g>
        ) : null}
        <path
          d="M162 58 C162 28, 238 28, 238 58"
          fill={isPlastered ? "#FBF9F4" : "#6E3020"}
          stroke="#1C1A17"
          strokeWidth="1.2"
        />
        <path d="M148 195 V146 C148 134, 168 134, 168 146 V195" fill="#1C1A17" fillOpacity="0.7" />
        <path d="M188 195 V138 C188 124, 212 124, 212 138 V195" fill="#1C1A17" fillOpacity="0.7" />
        <path d="M232 195 V146 C232 134, 252 134, 252 146 V195" fill="#1C1A17" fillOpacity="0.7" />
        <circle cx="200" cy="84" r="11" fill="#1C1A17" fillOpacity="0.6" />
        <text
          x="18"
          y="24"
          fill="#1C1A17"
          fontSize="9"
          fontFamily="monospace"
          letterSpacing="1.2"
        >
          {isPlastered ? "LIME-PLASTERED FINISH" : "EXPOSED LATERITE MASONRY"}
        </text>
      </svg>
    );
  }

  if (variant === "cathedral_towers") {
    const hasBothTowers = state === "before";
    return (
      <svg viewBox="0 0 360 220" className="h-full w-full" aria-hidden="true">
        <rect width="360" height="220" fill={hasBothTowers ? "#EDE6D6" : "#F6F2E9"} />
        <path d="M20 195 H340" stroke="#57524A" strokeWidth="1" />
        {/* Main central facade */}
        <rect x="115" y="76" width="130" height="119" fill="#FBF9F4" stroke="#1C1A17" strokeWidth="1.2" />
        <path d="M115 76 L180 48 L245 76" fill="#FBF9F4" stroke="#1C1A17" strokeWidth="1.2" />
        {/* Southern tower (always present) */}
        <rect x="245" y="42" width="44" height="153" fill="#FBF9F4" stroke="#1C1A17" strokeWidth="1.2" />
        <path d="M243 42 H291 L267 24 Z" fill="#B89146" stroke="#1C1A17" strokeWidth="1.1" />
        {/* Northern tower (collapsed 1776) */}
        {hasBothTowers ? (
          <g>
            <rect x="71" y="42" width="44" height="153" fill="#FBF9F4" stroke="#1C1A17" strokeWidth="1.2" />
            <path d="M69 42 H117 L93 24 Z" fill="#B89146" stroke="#1C1A17" strokeWidth="1.1" />
          </g>
        ) : (
          <g>
            <rect
              x="71"
              y="156"
              width="44"
              height="39"
              fill="#DCD3C2"
              stroke="#A44E36"
              strokeDasharray="3 2"
              strokeWidth="1.2"
            />
            <text x="74" y="148" fill="#A44E36" fontSize="8" fontFamily="monospace">
              COLLAPSED 1776
            </text>
          </g>
        )}
        <text x="18" y="24" fill="#1C1A17" fontSize="9" fontFamily="monospace" letterSpacing="1.2">
          {hasBothTowers ? "TWIN-TOWER ELEVATION (1640–1776)" : "ASYMMETRICAL PROFILE (POST-1776)"}
        </text>
      </svg>
    );
  }

  // reis_magos_reuse
  const isPrisonEra = state === "before";
  return (
    <svg viewBox="0 0 360 220" className="h-full w-full" aria-hidden="true">
      <rect width="360" height="220" fill={isPrisonEra ? "#DCD3C2" : "#EDE6D6"} />
      <path d="M20 192 Q180 184 340 192" stroke="#1B3B2B" strokeWidth="1.2" fill="none" />
      <path
        d="M55 186 L82 118 H155 L168 96 H248 L264 118 H305 L322 186 Z"
        fill={isPrisonEra ? "#8B8378" : "#A44E36"}
        stroke="#1C1A17"
        strokeWidth="1.2"
      />
      {isPrisonEra ? (
        <g stroke="#1C1A17" strokeWidth="1">
          <rect x="135" y="135" width="90" height="36" fill="#57524A" />
          <line x1="150" y1="135" x2="150" y2="171" />
          <line x1="165" y1="135" x2="165" y2="171" />
          <line x1="180" y1="135" x2="180" y2="171" />
          <line x1="195" y1="135" x2="195" y2="171" />
          <line x1="210" y1="135" x2="210" y2="171" />
        </g>
      ) : (
        <g>
          <rect x="135" y="135" width="90" height="36" fill="#FBF9F4" stroke="#1B3B2B" strokeWidth="1.2" />
          <text x="148" y="157" fill="#1B3B2B" fontSize="9" fontFamily="monospace">
            PUBLIC GALLERY
          </text>
        </g>
      )}
      <text x="18" y="24" fill="#1C1A17" fontSize="9" fontFamily="monospace" letterSpacing="1.2">
        {isPrisonEra ? "COLONIAL PRISON PHASE (UNTIL 1993)" : "RESTORED CULTURAL HERITAGE SPACE"}
      </text>
    </svg>
  );
}

interface BeforeAfterSliderProps {
  comparison: BeforeAfterComparison;
}

export function BeforeAfterSlider({ comparison }: BeforeAfterSliderProps) {
  const [position, setPosition] = useState(50);

  return (
    <article className="flex flex-col border border-hairline bg-paper">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline px-5 py-3.5">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-terracotta">
            Historical Transformation Study
          </span>
          <h3 className="font-serif text-2xl font-semibold text-ink">{comparison.title}</h3>
        </div>
        <EvidenceBadge status={comparison.verificationStatus} />
      </div>

      {/* Dual-Layer Clipped Comparison Viewport */}
      <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-hairline bg-linen select-none">
        {/* After Layer (Full Base) */}
        <div className="absolute inset-0">
          <ComparisonPlateSvg variant={comparison.variant} state="after" />
        </div>

        {/* Before Layer (Clipped Left-to-Right via clip-path) */}
        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <ComparisonPlateSvg variant={comparison.variant} state="before" />
        </div>

        {/* Divider Line & Handle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-terracotta shadow"
          style={{ left: `${position}%` }}
        >
          <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-paper bg-terracotta text-paper shadow">
            <MoveHorizontal className="h-4 w-4" />
          </div>
        </div>
      </div>

      {/* Accessible Keyboard Scrubber */}
      <div className="flex flex-col gap-3 border-b border-hairline bg-ivory px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
          <span className="text-forest">Before: {comparison.beforeLabel}</span>
          <span className="text-terracotta">After: {comparison.afterLabel}</span>
        </div>
        <label className="flex items-center gap-3">
          <span className="sr-only">Compare before and after historical states</span>
          <input
            type="range"
            min={0}
            max={100}
            value={position}
            onChange={(e) => setPosition(Number(e.target.value))}
            aria-label={`Before and after comparison slider for ${comparison.title}`}
            className="h-2 w-full cursor-ew-resize accent-terracotta"
          />
          <span className="w-12 text-right font-mono text-xs text-ink-muted">
            {position}%
          </span>
        </label>
      </div>

      {/* Caption & Attribution Notice */}
      <div className="flex flex-col gap-2 p-5">
        <p className="text-sm leading-relaxed text-ink-muted">
          {comparison.historicalChangeSummary}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3 font-mono text-[11px] text-forest">
          <span>Sources: {comparison.sourceCodes.join(", ")}</span>
          <span className="text-ink-muted">
            Measured Elevation Schematic — Archival Photo Licensing Pending
          </span>
        </div>
      </div>
    </article>
  );
}
