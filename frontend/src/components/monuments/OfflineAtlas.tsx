"use client";

import { Check, CloudOff, Download } from "lucide-react";
import { useState } from "react";
import { BASELINE_MONUMENTS } from "@/lib/heritage-data";

const CORE_ROUTES = [
  "/",
  "/monuments",
  "/sources",
  "/trails",
  "/timelines",
  "/explore",
  "/library",
  "/materials",
  "/liberation",
] as const;

type PackState =
  | { status: "idle" }
  | { status: "working"; done: number; total: number }
  | { status: "done"; cached: number; total: number; controlled: boolean }
  | { status: "error"; message: string };

/**
 * Deliberately caches the core atlas pages through the service worker
 * (fetches send `Accept: text/html`, which sw.js treats as page caching).
 * Every page then reads offline exactly as published.
 */
export function OfflineAtlas() {
  const [state, setState] = useState<PackState>({ status: "idle" });

  async function downloadPack() {
    const routes = [
      ...CORE_ROUTES,
      ...BASELINE_MONUMENTS.map((m) => `/monuments/${m.slug}`),
    ];
    setState({ status: "working", done: 0, total: routes.length });
    let cached = 0;
    try {
      for (const route of routes) {
        try {
          const response = await fetch(route, {
            headers: { Accept: "text/html" },
            credentials: "same-origin",
          });
          if (response.ok) cached += 1;
        } catch {
          // Keep going: one failed page should not abort the pack.
        }
        setState({ status: "working", done: cached, total: routes.length });
      }
      const controlled = Boolean(navigator.serviceWorker?.controller);
      setState({ status: "done", cached, total: routes.length, controlled });
    } catch {
      setState({
        status: "error",
        message: "The offline pack could not be prepared on this connection. Pages you visit still cache automatically.",
      });
    }
  }

  const working = state.status === "working";

  return (
    <section aria-labelledby="offline-pack-title" className="flex flex-col gap-4 border border-hairline bg-paper p-6 print:hidden">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-terracotta">
            <CloudOff className="h-4 w-4" aria-hidden="true" />
            Offline field pack
          </p>
          <h2 id="offline-pack-title" className="mt-1 font-serif text-3xl font-semibold text-ink">
            Take the whole atlas offline
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-muted">
            Fetched once through the service worker, then every core page —
            frontispiece, directory, all eight dossiers, sources, trails,
            timelines, map, and this library — reads without a connection.
          </p>
        </div>
        <button
          type="button"
          onClick={downloadPack}
          disabled={working}
          aria-live="polite"
          className="inline-flex items-center gap-1.5 bg-forest px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-paper transition-colors hover:bg-forest-deep disabled:cursor-not-allowed disabled:opacity-50"
        >
          {state.status === "done" ? (
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {working
            ? "Caching pages…"
            : state.status === "done"
              ? "Refresh offline pack"
              : "Download for offline"}
        </button>
      </div>

      {working ? (
        <div
          className="h-2 w-full border border-hairline bg-ivory"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={state.total}
          aria-valuenow={state.done}
          aria-label="Offline pack progress"
        >
          <div
            className="h-full bg-terracotta transition-[width] duration-300"
            style={{ width: `${state.total ? (state.done / state.total) * 100 : 0}%` }}
          />
        </div>
      ) : null}

      <p aria-live="polite" className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
        {state.status === "working" && `Caching ${state.done} of ${state.total} pages…`}
        {state.status === "done" &&
          (state.controlled
            ? `${state.cached} of ${state.total} pages are now available offline on this device.`
            : `${state.cached} of ${state.total} pages fetched. Reload once so the service worker takes control, then refresh the pack to cache offline.`)}
        {state.status === "error" && state.message}
        {state.status === "idle" &&
          "Nothing is uploaded; caching happens entirely in this browser."}
      </p>
    </section>
  );
}
