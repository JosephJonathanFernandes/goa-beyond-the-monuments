"use client";

import { useSyncExternalStore } from "react";

/**
 * Personal research library, stored only on this device (localStorage).
 * Nothing leaves the browser; there is no account and no tracking.
 */

export interface RecentItem {
  slug: string;
  viewedAt: number;
}

export interface LibraryState {
  bookmarks: string[];
  recent: RecentItem[];
  notes: Record<string, string>;
  /** Reading progress per dossier: furthest scroll fraction (0–1) and section id. */
  progress: Record<string, { fraction: number; section: string }>;
  /** Fieldwork checklist: monuments the visitor has personally visited. */
  visited: string[];
  /** Verification stamps: epoch ms when each monument was marked visited. */
  visitedAt: Record<string, number>;
  /** Saved field trails: named stop sequences built from the itinerary. */
  savedTrails: SavedTrail[];
}

export interface SavedTrail {
  id: string;
  name: string;
  slugs: string[];
  createdAt: number;
}

const STORAGE_KEY = "goa-atlas:library:v1";
const MAX_RECENT = 8;
const MAX_SAVED_TRAILS = 12;

const EMPTY: LibraryState = {
  bookmarks: [],
  recent: [],
  notes: {},
  progress: {},
  visited: [],
  visitedAt: {},
  savedTrails: [],
};

let cachedRaw: string | null = null;
let cachedState: LibraryState = EMPTY;

function readStorage(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

function parse(raw: string): LibraryState {
  if (raw === cachedRaw) return cachedState;
  cachedRaw = raw;
  if (!raw) {
    cachedState = EMPTY;
    return cachedState;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<LibraryState>;
    cachedState = {
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      recent: Array.isArray(parsed.recent) ? parsed.recent : [],
      notes:
        parsed.notes && typeof parsed.notes === "object" && !Array.isArray(parsed.notes)
          ? parsed.notes
          : {},
      progress:
        parsed.progress &&
        typeof parsed.progress === "object" &&
        !Array.isArray(parsed.progress)
          ? parsed.progress
          : {},
      visited: Array.isArray(parsed.visited) ? parsed.visited : [],
      visitedAt:
        parsed.visitedAt &&
        typeof parsed.visitedAt === "object" &&
        !Array.isArray(parsed.visitedAt)
          ? parsed.visitedAt
          : {},
      savedTrails: Array.isArray(parsed.savedTrails) ? parsed.savedTrails : [],
    };
  } catch {
    cachedState = EMPTY;
  }
  return cachedState;
}

function getSnapshot(): LibraryState {
  return parse(readStorage());
}

function getServerSnapshot(): LibraryState {
  return EMPTY;
}

function subscribe(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener("goa-library-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("goa-library-change", callback);
  };
}

function writeLibrary(next: LibraryState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage may be unavailable (private mode, quota). The in-memory
    // snapshot still updates via the change event below for this tab.
  }
  cachedRaw = null;
  window.dispatchEvent(new Event("goa-library-change"));
}

/** Reactive access to the personal library. Server snapshot is empty. */
export function useLibrary(): LibraryState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function toggleBookmark(slug: string): void {
  const current = getSnapshot();
  const bookmarks = current.bookmarks.includes(slug)
    ? current.bookmarks.filter((s) => s !== slug)
    : [slug, ...current.bookmarks];
  writeLibrary({ ...current, bookmarks });
}

export function recordRecent(slug: string): void {
  const current = getSnapshot();
  const existing = current.recent.find((item) => item.slug === slug);
  // Avoid rewriting storage (and re-renders) when just refreshing the stamp
  // within the same minute.
  if (existing && Date.now() - existing.viewedAt < 60_000) return;
  const recent = [
    { slug, viewedAt: Date.now() },
    ...current.recent.filter((item) => item.slug !== slug),
  ].slice(0, MAX_RECENT);
  writeLibrary({ ...current, recent });
}

export function setNote(slug: string, text: string): void {
  const current = getSnapshot();
  const notes = { ...current.notes };
  if (text.trim()) {
    notes[slug] = text;
  } else {
    delete notes[slug];
  }
  writeLibrary({ ...current, notes });
}

export function setProgress(
  slug: string,
  progress: { fraction: number; section: string }
): void {
  const current = getSnapshot();
  const existing = current.progress[slug];
  const fraction = Math.min(1, Math.max(0, progress.fraction));
  // Only ever move forward; ignore sub-percent jitter to avoid write spam.
  if (
    existing &&
    fraction < existing.fraction + 0.01 &&
    progress.section === existing.section
  ) {
    return;
  }
  writeLibrary({
    ...current,
    progress: { ...current.progress, [slug]: { fraction, section: progress.section } },
  });
}

export function toggleVisited(slug: string): void {
  const current = getSnapshot();
  const isVisited = current.visited.includes(slug);
  const visited = isVisited
    ? current.visited.filter((s) => s !== slug)
    : [...current.visited, slug];
  const visitedAt = { ...current.visitedAt };
  if (isVisited) {
    delete visitedAt[slug];
  } else {
    visitedAt[slug] = Date.now();
  }
  writeLibrary({ ...current, visited, visitedAt });
}

export function saveTrail(name: string, slugs: string[]): SavedTrail {
  const current = getSnapshot();
  const trail: SavedTrail = {
    id: `trail-${Date.now()}`,
    name: name.trim() || "Untitled trail",
    slugs: [...slugs],
    createdAt: Date.now(),
  };
  const savedTrails = [trail, ...current.savedTrails].slice(0, MAX_SAVED_TRAILS);
  writeLibrary({ ...current, savedTrails });
  return trail;
}

export function deleteSavedTrail(id: string): void {
  const current = getSnapshot();
  writeLibrary({
    ...current,
    savedTrails: current.savedTrails.filter((trail) => trail.id !== id),
  });
}

export function clearLibrary(): void {
  writeLibrary(EMPTY);
}

/** Format a timestamp like "12 Dec 2026". */
export function formatViewedDate(timestamp: number): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(timestamp));
}
