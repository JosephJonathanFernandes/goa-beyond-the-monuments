"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookmarkPlus,
  Check,
  Copy,
  Download,
  Navigation,
  Printer,
  Route as RouteIcon,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { copyText, downloadTextFile } from "@/lib/clipboard";
import { SITE_NAME, absoluteUrl } from "@/lib/site";
import { BASELINE_MONUMENTS } from "@/lib/heritage-data";
import {
  formatDistance,
  googleMapsLegUrl,
  googleMapsRouteUrl,
  nearestNeighbourRoute,
  type RouteStop,
} from "@/lib/geo";
import { saveTrail, useLibrary } from "@/lib/library";

type OrderMode = "nearest" | "plate";

function itineraryMarkdown(stops: RouteStop[], mode: OrderMode): string {
  const total = stops[stops.length - 1]?.cumulativeKm ?? 0;
  const lines = [
    `# Field itinerary — ${SITE_NAME}`,
    "",
    `Ordering: ${mode === "nearest" ? "nearest-neighbour from the first stop" : "plate order"}.`,
    `Straight-line total: ${formatDistance(total)} (road distance will differ).`,
    "",
  ];
  stops.forEach((stop, index) => {
    const m = stop.monument;
    lines.push(
      `${index + 1}. **${m.name}** (${m.plateNumber}) — ${m.category}, ${m.taluka} Taluka`,
      `   ${m.periodLabel} · ${m.coordinatesLabel} · leg ${formatDistance(stop.legKm)} · cumulative ${formatDistance(stop.cumulativeKm)}`,
      `   ${absoluteUrl(`/monuments/${m.slug}`)}`,
      ""
    );
  });
  lines.push("Evidence before eloquence.");
  return `${lines.join("\n")}\n`;
}

function itineraryCsv(stops: RouteStop[]): string {
  const cell = (value: string) => `"${value.replace(/"/g, '""')}"`;
  const rows = [
    ["stop", "name", "plate", "category", "taluka", "latitude", "longitude", "legKm", "cumulativeKm", "url"],
    ...stops.map((stop, index) => {
      const m = stop.monument;
      return [
        String(index + 1),
        m.name,
        m.plateNumber,
        m.category,
        m.taluka,
        String(m.latitude),
        String(m.longitude),
        stop.legKm.toFixed(2),
        stop.cumulativeKm.toFixed(2),
        absoluteUrl(`/monuments/${m.slug}`),
      ];
    }),
  ];
  return `${rows.map((row) => row.map(cell).join(",")).join("\n")}\n`;
}

export function ItineraryBuilder() {
  const library = useLibrary();
  // null = follow the saved library until the visitor edits the selection.
  const [selectionOverride, setSelectionOverride] = useState<string[] | null>(null);
  const [orderMode, setOrderMode] = useState<OrderMode>("nearest");
  const [startSlug, setStartSlug] = useState<string>("");
  const [done, setDone] = useState<"copy" | "md" | "csv" | "saved" | null>(null);
  const [trailName, setTrailName] = useState("");

  useEffect(() => {
    if (!done) return;
    const timer = window.setTimeout(() => setDone(null), 2400);
    return () => window.clearTimeout(timer);
  }, [done]);

  // Trails and shared links can pre-select stops: /library?itinerary=a,b,c
  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("itinerary");
    if (!param) return;
    const valid = param
      .split(",")
      .map((slug) => slug.trim())
      .filter((slug) => BASELINE_MONUMENTS.some((m) => m.slug === slug));
    if (valid.length > 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- URL deep link read once after mount to keep /library static.
      setSelectionOverride(valid);
    }
  }, []);

  const selectedSlugs = selectionOverride ?? library.bookmarks;
  const selected = useMemo(
    () =>
      BASELINE_MONUMENTS.filter((m) => selectedSlugs.includes(m.slug)).sort((a, b) =>
        a.plateNumber.localeCompare(b.plateNumber)
      ),
    [selectedSlugs]
  );

  const effectiveStart = selected.some((m) => m.slug === startSlug)
    ? startSlug
    : (selected[0]?.slug ?? "");

  const stops = useMemo<RouteStop[]>(() => {
    if (selected.length < 2) return [];
    if (orderMode === "plate") {
      let cumulative = 0;
      let previous: (typeof selected)[number] | null = null;
      return selected.map((monument) => {
        const from = previous;
        // Inline haversine via nearestNeighbourRoute with two points is
        // overkill; reuse it per leg for a single authoritative formula.
        const legKm = from
          ? nearestNeighbourRoute([from, monument], { startSlug: from.slug })[1].legKm
          : 0;
        cumulative += legKm;
        previous = monument;
        return { monument, legKm, cumulativeKm: cumulative };
      });
    }
    return nearestNeighbourRoute(selected, { startSlug: effectiveStart });
  }, [selected, orderMode, effectiveStart]);

  function toggle(slug: string) {
    const current = selected.map((m) => m.slug);
    const next = current.includes(slug)
      ? current.filter((s) => s !== slug)
      : [...current, slug];
    setSelectionOverride(next);
  }

  async function copyItinerary() {
    const ok = await copyText(itineraryMarkdown(stops, orderMode));
    if (ok) setDone("copy");
    else window.prompt("Copy this itinerary:", itineraryMarkdown(stops, orderMode));
  }

  const totalKm = stops[stops.length - 1]?.cumulativeKm ?? 0;

  return (
    <section aria-labelledby="itinerary-title" className="flex flex-col gap-5 border border-hairline bg-paper p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-terracotta">
            <RouteIcon className="h-4 w-4" aria-hidden="true" />
            Field itinerary
          </p>
          <h2 id="itinerary-title" className="mt-1 font-serif text-3xl font-semibold text-ink">
            Walk the atlas, in order
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-muted">
            Pick dossiers — your saved ones are pre-selected — and the atlas
            orders them for the ground. Distances are straight-line between
            the published coordinates; roads will differ.
          </p>
        </div>
        <span aria-live="polite" className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
          {selected.length} selected
        </span>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Choose stops">
        {BASELINE_MONUMENTS.map((m) => {
          const active = selected.some((s) => s.slug === m.slug);
          return (
            <button
              key={m.slug}
              type="button"
              onClick={() => toggle(m.slug)}
              aria-pressed={active}
              className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] transition-colors ${
                active
                  ? "border-forest bg-forest text-paper"
                  : "border-hairline bg-ivory text-ink-muted hover:border-forest hover:text-ink"
              }`}
            >
              {active ? <Check className="h-3 w-3" aria-hidden="true" /> : null}
              {m.plateNumber.replace("PLATE ", "")} · {m.name.split(" ").slice(0, 2).join(" ")}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
          Order
          <select
            value={orderMode}
            onChange={(e) => setOrderMode(e.target.value as OrderMode)}
            className="border border-hairline bg-ivory px-2 py-1.5 text-xs normal-case tracking-normal text-ink"
          >
            <option value="nearest">Nearest neighbour</option>
            <option value="plate">Plate order</option>
          </select>
        </label>
        {orderMode === "nearest" && selected.length > 1 ? (
          <label className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
            Start at
            <select
              value={effectiveStart}
              onChange={(e) => setStartSlug(e.target.value)}
              className="border border-hairline bg-ivory px-2 py-1.5 text-xs normal-case tracking-normal text-ink"
            >
              {selected.map((m) => (
                <option key={m.slug} value={m.slug}>
                  {m.name}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <button
          type="button"
          onClick={() => setSelectionOverride(BASELINE_MONUMENTS.map((m) => m.slug))}
          className="font-mono text-[10px] uppercase tracking-[0.12em] text-forest hover:text-terracotta hover:underline"
        >
          Select all eight
        </button>
        <button
          type="button"
          onClick={() => setSelectionOverride([])}
          className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted hover:text-terracotta"
        >
          Clear
        </button>
      </div>

      {stops.length < 2 ? (
        <p role="status" className="border border-dashed border-hairline bg-ivory/60 p-5 text-sm leading-relaxed text-ink-muted">
          Choose at least two dossiers above — or save some with the bookmark
          button and they will be pre-selected here.
        </p>
      ) : (
        <>
          <ol className="flex flex-col border border-hairline">
            {stops.map((stop, index) => {
              const m = stop.monument;
              const previous = index > 0 ? stops[index - 1].monument : null;
              return (
                <li
                  key={m.slug}
                  className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3 ${
                    index > 0 ? "border-t border-hairline" : ""
                  } ${index % 2 === 1 ? "bg-ivory/50" : "bg-paper"}`}
                >
                  <div className="flex min-w-0 items-baseline gap-3">
                    <span className="font-mono text-xs font-semibold text-terracotta">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <Link
                        href={`/monuments/${m.slug}`}
                        className="font-serif text-lg font-semibold text-ink hover:text-terracotta hover:underline"
                      >
                        {m.name}
                      </Link>
                      <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-muted">
                        {m.category} · {m.taluka} ·{" "}
                        {index === 0
                          ? "start here"
                          : `leg ${formatDistance(stop.legKm)} · total ${formatDistance(stop.cumulativeKm)}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {previous ? (
                      <a
                        href={googleMapsLegUrl(previous, m)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.1em] text-forest hover:text-terracotta"
                      >
                        <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                        Leg directions
                      </a>
                    ) : null}
                    <Link
                      href={`/monuments/${m.slug}`}
                      className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.1em] text-terracotta hover:underline"
                    >
                      Dossier
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </Link>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="flex flex-wrap items-center gap-3 border border-dashed border-hairline bg-ivory/60 p-4 print:hidden">
            <label htmlFor="trail-name" className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
              Name this trail
            </label>
            <input
              id="trail-name"
              type="text"
              value={trailName}
              onChange={(e) => setTrailName(e.target.value)}
              placeholder="e.g. Mandovi mouth day"
              maxLength={80}
              className="min-w-48 flex-1 border border-hairline bg-paper px-3 py-2 text-sm text-ink placeholder:text-ink-muted"
            />
            <button
              type="button"
              aria-live="polite"
              onClick={() => {
                saveTrail(trailName.trim() || `Trail of ${stops.length} stops`, stops.map((s) => s.monument.slug));
                setTrailName("");
                setDone("saved");
              }}
              className="inline-flex items-center gap-1.5 border border-terracotta/40 bg-terracotta/5 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-terracotta transition-colors hover:bg-terracotta hover:text-paper"
            >
              {done === "saved" ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {done === "saved" ? "Saved to library" : "Save trail"}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p aria-live="polite" className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
              Straight-line total {formatDistance(totalKm)} · roads will differ
            </p>
            <div className="flex flex-wrap items-center gap-2 print:hidden">
              <a
                href={googleMapsRouteUrl(stops)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 bg-forest px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-paper transition-colors hover:bg-forest-deep"
              >
                <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                Full route in Maps
              </a>
              <button
                type="button"
                onClick={copyItinerary}
                aria-live="polite"
                className="inline-flex items-center gap-1.5 border border-forest/25 bg-ivory px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-forest transition-colors hover:bg-forest hover:text-paper"
              >
                {done === "copy" ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {done === "copy" ? "Copied" : "Copy"}
              </button>
              <button
                type="button"
                onClick={() => {
                  downloadTextFile("goa-field-itinerary.md", itineraryMarkdown(stops, orderMode), "text/markdown");
                  setDone("md");
                }}
                aria-live="polite"
                className="inline-flex items-center gap-1.5 border border-forest/25 bg-ivory px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-forest transition-colors hover:bg-forest hover:text-paper"
              >
                {done === "md" ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {done === "md" ? "Downloaded" : ".md"}
              </button>
              <button
                type="button"
                onClick={() => {
                  downloadTextFile("goa-field-itinerary.csv", itineraryCsv(stops), "text/csv");
                  setDone("csv");
                }}
                aria-live="polite"
                className="inline-flex items-center gap-1.5 border border-forest/25 bg-ivory px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-forest transition-colors hover:bg-forest hover:text-paper"
              >
                {done === "csv" ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {done === "csv" ? "Downloaded" : "CSV"}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 border border-hairline bg-ivory px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink transition-colors hover:border-forest"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                Print
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
