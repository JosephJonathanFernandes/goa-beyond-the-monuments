"use client";

import { useState } from "react";
import { AudioStoryPlayer } from "@/components/immersive/AudioStoryPlayer";
import { BeforeAfterSlider } from "@/components/immersive/BeforeAfterSlider";
import { BEFORE_AFTER_COMPARISONS } from "@/lib/heritage-data";

export function StoriesImmersiveClient() {
  const [selectedId, setSelectedId] = useState(BEFORE_AFTER_COMPARISONS[0].id);

  const activeComparison =
    BEFORE_AFTER_COMPARISONS.find((c) => c.id === selectedId) ??
    BEFORE_AFTER_COMPARISONS[0];

  return (
    <div className="flex flex-col gap-16">
      {/* Audio Storytelling */}
      <section className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta">
            Curated Audio Storytelling
          </span>
          <h2 className="font-serif text-3xl font-semibold text-ink">
            Listen &amp; Read: Evidence-Based Heritage Narratives
          </h2>
          <p className="max-w-3xl text-sm leading-relaxed text-ink-muted">
            Select a chapter below to listen with synchronized transcript highlighting or
            read the cited narrative directly.
          </p>
        </div>
        <AudioStoryPlayer />
      </section>

      {/* Before-and-After Historical Transformations */}
      <section className="flex flex-col gap-6 border-t border-hairline pt-14">
        <div className="flex flex-col gap-2">
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta">
            Before-and-After Architectural Comparisons
          </span>
          <h2 className="font-serif text-3xl font-semibold text-ink">
            How Conservation &amp; Time Reshaped Goa&apos;s Monuments
          </h2>
          <p className="max-w-3xl text-sm leading-relaxed text-ink-muted">
            Drag or use keyboard arrow keys on the comparison slider to examine documented
            material and structural transformations.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Before and after transformation studies"
          className="grid gap-3 md:grid-cols-3"
        >
          {BEFORE_AFTER_COMPARISONS.map((item) => {
            const active = item.id === activeComparison.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedId(item.id)}
                className={`border p-4 text-left transition-colors ${
                  active
                    ? "border-forest bg-forest text-paper"
                    : "border-hairline bg-paper text-ink hover:border-forest"
                }`}
              >
                <span
                  className={`block font-mono text-[10px] uppercase tracking-[0.14em] ${
                    active ? "text-gold" : "text-terracotta"
                  }`}
                >
                  {item.monumentSlug}
                </span>
                <span className="mt-1 block font-serif text-lg font-semibold leading-snug">
                  {item.title}
                </span>
              </button>
            );
          })}
        </div>

        <BeforeAfterSlider key={activeComparison.id} comparison={activeComparison} />
      </section>
    </div>
  );
}
