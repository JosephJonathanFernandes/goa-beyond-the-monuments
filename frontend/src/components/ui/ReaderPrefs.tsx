"use client";

import { useEffect } from "react";
import {
  applyReaderPrefs,
  setReaderPrefs,
  useReaderPrefs,
  type MotionPreference,
  type ReaderFont,
  type TextSize,
} from "@/lib/reader-prefs";

/** Applies saved reading preferences on every page (renders nothing). */
export function ReaderPrefsApplier() {
  const prefs = useReaderPrefs();
  useEffect(() => {
    applyReaderPrefs(prefs);
  }, [prefs]);
  return null;
}

const SIZES: Array<{ value: TextSize; label: string }> = [
  { value: "normal", label: "A" },
  { value: "large", label: "A+" },
  { value: "xlarge", label: "A++" },
];

const FONTS: Array<{ value: ReaderFont; label: string }> = [
  { value: "serif", label: "Serif" },
  { value: "sans", label: "Sans" },
];

const MOTIONS: Array<{ value: MotionPreference; label: string }> = [
  { value: "auto", label: "Auto" },
  { value: "reduced", label: "Reduced" },
];

/** Compact reading-controls for the dossier rail. */
export function ReaderPrefsControls() {
  const prefs = useReaderPrefs();

  return (
    <div className="flex flex-col gap-3 border-t border-hairline pt-4 print:hidden">
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-terracotta">
        Reading comfort
      </p>

      <div className="flex items-center justify-between gap-2">
        <span id="reader-size-label" className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
          Text size
        </span>
        <span role="group" aria-labelledby="reader-size-label" className="inline-flex border border-hairline">
          {SIZES.map((size) => {
            const active = prefs.textSize === size.value;
            return (
              <button
                key={size.value}
                type="button"
                aria-pressed={active}
                onClick={() => setReaderPrefs({ textSize: size.value })}
                className={`px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  active ? "bg-forest text-paper" : "bg-ivory text-ink-muted hover:text-ink"
                }`}
              >
                {size.label}
              </button>
            );
          })}
        </span>
      </div>

      <div className="flex items-center justify-between gap-2">
        <span id="reader-font-label" className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
          Typeface
        </span>
        <span role="group" aria-labelledby="reader-font-label" className="inline-flex border border-hairline">
          {FONTS.map((font) => {
            const active = prefs.font === font.value;
            return (
              <button
                key={font.value}
                type="button"
                aria-pressed={active}
                onClick={() => setReaderPrefs({ font: font.value })}
                className={`px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                  active ? "bg-forest text-paper" : "bg-ivory text-ink-muted hover:text-ink"
                }`}
              >
                {font.label}
              </button>
            );
          })}
        </span>
      </div>

      <div className="flex items-center justify-between gap-2">
        <span id="reader-motion-label" className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
          Motion
        </span>
        <span role="group" aria-labelledby="reader-motion-label" className="inline-flex border border-hairline">
          {MOTIONS.map((motion) => {
            const active = prefs.motion === motion.value;
            return (
              <button
                key={motion.value}
                type="button"
                aria-pressed={active}
                onClick={() => setReaderPrefs({ motion: motion.value })}
                className={`px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                  active ? "bg-forest text-paper" : "bg-ivory text-ink-muted hover:text-ink"
                }`}
              >
                {motion.label}
              </button>
            );
          })}
        </span>
      </div>
      <p className="text-[11px] leading-relaxed text-ink-muted">
        Applies across the atlas and is remembered on this device.
      </p>
    </div>
  );
}
