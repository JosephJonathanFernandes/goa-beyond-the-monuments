"use client";

import { useSyncExternalStore } from "react";

/**
 * Reading preferences stored only on this device.
 * Applied to the document element via data attributes (see globals.css).
 */

export type TextSize = "normal" | "large" | "xlarge";
export type ReaderFont = "serif" | "sans";
export type MotionPreference = "auto" | "reduced";

export interface ReaderPrefs {
  textSize: TextSize;
  font: ReaderFont;
  motion: MotionPreference;
}

const STORAGE_KEY = "goa-atlas:reader-prefs:v1";
const DEFAULTS: ReaderPrefs = { textSize: "normal", font: "serif", motion: "auto" };

let cachedRaw: string | null = null;
let cachedPrefs: ReaderPrefs = DEFAULTS;

function parse(raw: string): ReaderPrefs {
  if (raw === cachedRaw) return cachedPrefs;
  cachedRaw = raw;
  if (!raw) {
    cachedPrefs = DEFAULTS;
    return cachedPrefs;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<ReaderPrefs>;
    cachedPrefs = {
      textSize:
        parsed.textSize === "large" || parsed.textSize === "xlarge"
          ? parsed.textSize
          : "normal",
      font: parsed.font === "sans" ? "sans" : "serif",
      motion: parsed.motion === "reduced" ? "reduced" : "auto",
    };
  } catch {
    cachedPrefs = DEFAULTS;
  }
  return cachedPrefs;
}

function readStorage(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

function getSnapshot(): ReaderPrefs {
  return parse(readStorage());
}

function getServerSnapshot(): ReaderPrefs {
  return DEFAULTS;
}

function subscribe(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener("goa-reader-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("goa-reader-change", callback);
  };
}

export function useReaderPrefs(): ReaderPrefs {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function setReaderPrefs(patch: Partial<ReaderPrefs>): void {
  const next: ReaderPrefs = { ...getSnapshot(), ...patch };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Unavailable storage: in-memory snapshot still updates via event.
  }
  cachedRaw = null;
  window.dispatchEvent(new Event("goa-reader-change"));
}

/** Reflect preferences onto <html> so CSS can scale type and swap fonts. */
export function applyReaderPrefs(prefs: ReaderPrefs): void {
  const root = document.documentElement;
  if (prefs.textSize === "normal") {
    delete root.dataset.textSize;
  } else {
    root.dataset.textSize = prefs.textSize;
  }
  if (prefs.font === "sans") {
    root.dataset.readerFont = "sans";
  } else {
    delete root.dataset.readerFont;
  }
  if (prefs.motion === "reduced") {
    root.dataset.motion = "reduce";
  } else {
    delete root.dataset.motion;
  }
}
