"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import { PERSPECTIVE_PREVIEW_ITEMS } from "@/lib/heritage-data";

export function PerspectivePreview() {
  const [activeId, setActiveId] = useState<"established" | "interpretations" | "gaps">(
    "established"
  );

  const current =
    PERSPECTIVE_PREVIEW_ITEMS.find((item) => item.id === activeId) ??
    PERSPECTIVE_PREVIEW_ITEMS[0];

  return (
    <div className="border border-hairline bg-paper">
      <div
        role="tablist"
        aria-label="Historical evidence layers"
        className="grid grid-cols-1 border-b border-hairline sm:grid-cols-3"
      >
        {PERSPECTIVE_PREVIEW_ITEMS.map((item) => {
          const selected = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveId(item.id)}
              className={`flex flex-col items-start gap-1 border-b border-hairline px-5 py-4 text-left transition-colors sm:border-b-0 sm:border-r last:border-r-0 ${
                selected
                  ? "bg-forest text-paper"
                  : "bg-paper text-ink-muted hover:bg-linen/60 hover:text-ink"
              }`}
            >
              <span
                className={`font-mono text-[10px] uppercase tracking-[0.16em] ${
                  selected ? "text-gold" : "text-terracotta"
                }`}
              >
                {item.eyebrow}
              </span>
              <span className="font-serif text-lg font-semibold">{item.label}</span>
            </button>
          );
        })}
      </div>

      <div role="tabpanel" className="flex flex-col gap-5 p-6 sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <EvidenceBadge status={current.status} />
          <span className="font-mono text-xs text-ink-muted">{current.claimIdentifier}</span>
        </div>

        <h3 className="font-serif text-2xl font-semibold leading-snug text-ink sm:text-3xl">
          {current.headline}
        </h3>

        <p className="max-w-3xl text-base leading-relaxed text-ink-muted">{current.body}</p>

        <div className="flex flex-col justify-between gap-4 border-t border-hairline pt-5 sm:flex-row sm:items-center">
          <p className="font-mono text-xs leading-relaxed text-forest">
            {current.evidenceNote}
          </p>
          <Link
            href="/perspectives"
            className="inline-flex shrink-0 items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-terracotta hover:underline"
          >
            Open Perspective Explorer
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
