"use client";

/* eslint-disable react-hooks/set-state-in-effect -- Shareable map state is read from the URL after mount so /explore stays statically prerendered (same pattern as the directory). */

import "maplibre-gl/dist/maplibre-gl.css";
import Link from "next/link";
import { ArrowRight, Compass, MapPin, RotateCcw, Search } from "lucide-react";
import {
  GeolocateControl,
  Map as MapLibreMap,
  Marker,
  NavigationControl,
  type StyleSpecification,
} from "maplibre-gl";
import { useEffect, useMemo, useRef, useState } from "react";
import { NearMe } from "@/components/explore/NearMe";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import { BookmarkButton } from "@/components/monuments/BookmarkButton";
import {
  bearingDegrees,
  cardinalDirection,
  formatDistance,
  haversineKm,
} from "@/lib/geo";
import { BASELINE_MONUMENTS, BaselineMonument } from "@/lib/heritage-data";

const CATEGORIES = [
  "All",
  "Temple",
  "Church",
  "Fort",
  "Mosque",
  "Archaeological Site",
] as const;

const TALUKAS = ["All", "Tiswadi", "Bardez", "Salcete", "Sanguem", "Ponda"] as const;

const ERAS = [
  "All",
  "Prehistoric",
  "Early Historic",
  "Kadamba",
  "Adil Shahi",
  "Estado da Índia",
] as const;

const SIGNIFICANCE_FILTERS = [
  "All",
  "UNESCO World Heritage",
  "ASI Protected",
  "State Protected",
] as const;

const GOA_CENTER: [number, number] = [74.02, 15.38];

const RASTER_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    "carto-voyager": {
      type: "raster",
      tiles: [
        "https://a.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png",
        "https://b.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png",
      ],
      tileSize: 256,
      attribution: "&copy; OpenStreetMap contributors &copy; CARTO",
    },
  },
  layers: [
    {
      id: "carto-base",
      type: "raster",
      source: "carto-voyager",
      minzoom: 0,
      maxzoom: 19,
    },
  ],
};

function getMarkerColor(category: BaselineMonument["category"]): string {
  switch (category) {
    case "Temple":
      return "#A44E36";
    case "Church":
      return "#1B3B2B";
    case "Fort":
      return "#B89146";
    case "Mosque":
      return "#2B5B45";
    default:
      return "#57524A";
  }
}

export function HeritageExplorerClient() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("All");
  const [taluka, setTaluka] = useState<string>("All");
  const [era, setEra] = useState<string>("All");
  const [significance, setSignificance] = useState<string>("All");
  const [selectedSlug, setSelectedSlug] = useState<string>(
    BASELINE_MONUMENTS[0].slug
  );
  const [mapError, setMapError] = useState<string | null>(null);
  const [urlReady, setUrlReady] = useState(false);

  // Deep links (e.g. /explore?site=fort-aguada&category=Fort) restore the
  // full map view after mount so the page stays fully static.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q");
    const categoryParam = params.get("category");
    const talukaParam = params.get("taluka");
    const eraParam = params.get("era");
    const significanceParam = params.get("significance");
    const site = params.get("site");

    if (q) setQuery(q);
    if (categoryParam && CATEGORIES.includes(categoryParam as (typeof CATEGORIES)[number])) {
      setCategory(categoryParam);
    }
    if (talukaParam && TALUKAS.includes(talukaParam as (typeof TALUKAS)[number])) {
      setTaluka(talukaParam);
    }
    if (eraParam && ERAS.includes(eraParam as (typeof ERAS)[number])) {
      setEra(eraParam);
    }
    if (
      significanceParam &&
      SIGNIFICANCE_FILTERS.includes(significanceParam as (typeof SIGNIFICANCE_FILTERS)[number])
    ) {
      setSignificance(significanceParam);
    }
    if (site && BASELINE_MONUMENTS.some((m) => m.slug === site)) {
      setSelectedSlug(site);
    }
    setUrlReady(true);
  }, []);

  // Mirror the current view back into the URL so it can be shared.
  useEffect(() => {
    if (!urlReady) return;
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (category !== "All") params.set("category", category);
    if (taluka !== "All") params.set("taluka", taluka);
    if (era !== "All") params.set("era", era);
    if (significance !== "All") params.set("significance", significance);
    params.set("site", selectedSlug);
    const search = params.toString();
    const nextUrl = `${window.location.pathname}?${search}`;
    if (nextUrl !== `${window.location.pathname}${window.location.search}`) {
      window.history.replaceState(null, "", nextUrl);
    }
  }, [urlReady, query, category, taluka, era, significance, selectedSlug]);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<Marker[]>([]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BASELINE_MONUMENTS.filter((m) => {
      if (category !== "All" && m.category !== category) return false;
      if (taluka !== "All" && m.taluka !== taluka) return false;
      if (era !== "All" && m.eraTag !== era) return false;
      if (significance !== "All" && !m.significanceTags.includes(significance)) {
        return false;
      }
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.region.toLowerCase().includes(q) ||
        m.architecturalStyle.toLowerCase().includes(q) ||
        m.primaryMaterials.some((mat) => mat.toLowerCase().includes(q))
      );
    });
  }, [query, category, taluka, era, significance]);

  const activeMonument = useMemo(() => {
    return (
      filtered.find((m) => m.slug === selectedSlug) ??
      filtered[0] ??
      BASELINE_MONUMENTS[0]
    );
  }, [filtered, selectedSlug]);

  const distancesFromActive = useMemo(
    () =>
      BASELINE_MONUMENTS.filter((m) => m.slug !== activeMonument.slug)
        .map((monument) => ({
          monument,
          distanceKm: haversineKm(activeMonument, monument),
          direction: cardinalDirection(bearingDegrees(activeMonument, monument)),
        }))
        .sort((a, b) => a.distanceKm - b.distanceKm),
    [activeMonument]
  );

  // Initialize MapLibre GL once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    try {
      const map = new MapLibreMap({
        container: mapContainerRef.current,
        style: RASTER_STYLE,
        center: GOA_CENTER,
        zoom: 9.4,
        attributionControl: { compact: true },
      });
      map.addControl(new NavigationControl({ showCompass: false }), "top-right");
      map.addControl(
        new GeolocateControl({
          positionOptions: { enableHighAccuracy: true },
          trackUserLocation: true,
          showUserLocation: true,
        }),
        "top-right"
      );
      map.on("error", () => {
        // Keep interactive UI working even if external tiles fail offline
      });
      mapRef.current = map;

      return () => {
        map.remove();
        mapRef.current = null;
      };
    } catch {
      queueMicrotask(() => {
        setMapError(
          "WebGL map canvas is unavailable in this browser context; interactive directory and site inspector remain active."
        );
      });
    }
  }, []);

  // Sync markers whenever filtered list or active selection changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];

    filtered.forEach((monument) => {
      const isSelected = monument.slug === activeMonument.slug;
      const el = document.createElement("button");
      el.type = "button";
      el.setAttribute("aria-label", `Select ${monument.name} (${monument.category})`);
      el.style.width = isSelected ? "22px" : "16px";
      el.style.height = isSelected ? "22px" : "16px";
      el.style.borderRadius = "9999px";
      el.style.backgroundColor = getMarkerColor(monument.category);
      el.style.border = isSelected ? "3px solid #FBF9F4" : "2px solid #FBF9F4";
      el.style.boxShadow = isSelected
        ? "0 0 0 3px rgba(164, 78, 54, 0.45)"
        : "0 1px 4px rgba(0,0,0,0.35)";
      el.style.cursor = "pointer";

      el.addEventListener("click", () => {
        setSelectedSlug(monument.slug);
        map.flyTo({
          center: [monument.longitude, monument.latitude],
          zoom: 12.2,
          duration: 700,
        });
      });

      const marker = new Marker({ element: el })
        .setLngLat([monument.longitude, monument.latitude])
        .addTo(map);
      markersRef.current.push(marker);
    });
  }, [filtered, activeMonument]);

  function handleSelectMonument(monument: BaselineMonument) {
    setSelectedSlug(monument.slug);
    if (mapRef.current) {
      mapRef.current.flyTo({
        center: [monument.longitude, monument.latitude],
        zoom: 12.2,
        duration: 700,
      });
    }
  }

  function handleSelectMonumentBySlug(slug: string) {
    const monument = BASELINE_MONUMENTS.find((m) => m.slug === slug);
    if (monument) handleSelectMonument(monument);
  }

  function handleResetFilters() {
    setQuery("");
    setCategory("All");
    setTaluka("All");
    setEra("All");
    setSignificance("All");
    if (mapRef.current) {
      mapRef.current.flyTo({ center: GOA_CENTER, zoom: 9.4, duration: 700 });
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Multi-Facet Filter Bar */}
      <div className="grid gap-4 border border-hairline bg-paper p-5 lg:grid-cols-12">
        <div className="relative lg:col-span-4">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <label htmlFor="explore-search" className="sr-only">
            Search sites by name, region, or material
          </label>
          <input
            id="explore-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search monuments, regions, materials..."
            className="w-full border border-hairline bg-ivory py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-7">
          <select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="border border-hairline bg-ivory px-3 py-2 text-xs text-ink"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                Category: {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by taluka"
            value={taluka}
            onChange={(e) => setTaluka(e.target.value)}
            className="border border-hairline bg-ivory px-3 py-2 text-xs text-ink"
          >
            {TALUKAS.map((t) => (
              <option key={t} value={t}>
                Taluka: {t}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by historical period"
            value={era}
            onChange={(e) => setEra(e.target.value)}
            className="border border-hairline bg-ivory px-3 py-2 text-xs text-ink"
          >
            {ERAS.map((item) => (
              <option key={item} value={item}>
                Period: {item}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by significance"
            value={significance}
            onChange={(e) => setSignificance(e.target.value)}
            className="border border-hairline bg-ivory px-3 py-2 text-xs text-ink"
          >
            {SIGNIFICANCE_FILTERS.map((sig) => (
              <option key={sig} value={sig}>
                Status: {sig}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleResetFilters}
          className="inline-flex items-center justify-center gap-1.5 border border-hairline bg-ivory px-3 py-2 font-mono text-xs uppercase tracking-wider text-ink-muted hover:border-forest hover:text-forest lg:col-span-1"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset
        </button>
      </div>

      <NearMe
        onSelect={handleSelectMonumentBySlug}
        activeSlug={activeMonument.slug}
      />

      {/* Main Map + Site List / Inspector */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left List */}
        <aside className="flex max-h-[540px] flex-col gap-3 overflow-y-auto border border-hairline bg-paper p-4 lg:col-span-4">
          <div className="flex items-center justify-between border-b border-hairline pb-2.5">
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-forest">
              {filtered.length} Heritage Site(s)
            </span>
            <span className="font-mono text-[11px] text-ink-muted">Click to focus</span>
          </div>

          {filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-muted">
              No heritage sites match the selected filters.
            </p>
          ) : (
            filtered.map((m) => {
              const selected = m.slug === activeMonument.slug;
              return (
                <button
                  key={m.slug}
                  type="button"
                  onClick={() => handleSelectMonument(m)}
                  className={`flex flex-col items-start gap-1 border p-3.5 text-left transition-colors ${
                    selected
                      ? "border-forest bg-forest text-paper"
                      : "border-hairline bg-ivory text-ink hover:border-forest/50"
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span
                      className={`font-mono text-[10px] uppercase tracking-[0.14em] ${
                        selected ? "text-gold" : "text-terracotta"
                      }`}
                    >
                      {m.category} • {m.taluka}
                    </span>
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-paper"
                      style={{ backgroundColor: getMarkerColor(m.category) }}
                      aria-hidden="true"
                    />
                  </div>
                  <span className="font-serif text-lg font-semibold leading-snug">
                    {m.name}
                  </span>
                  <span
                    className={`font-mono text-[11px] ${
                      selected ? "text-ivory/80" : "text-ink-muted"
                    }`}
                  >
                    {m.periodLabel}
                  </span>
                </button>
              );
            })
          )}
        </aside>

        {/* Map Canvas & Active Site Inspector */}
        <div className="flex flex-col gap-6 lg:col-span-8">
          <div className="relative overflow-hidden border border-hairline bg-linen">
            {mapError ? (
              <div className="flex h-[380px] flex-col items-center justify-center gap-3 p-8 text-center">
                <Compass className="h-8 w-8 text-forest" aria-hidden="true" />
                <p className="max-w-md text-sm text-ink-muted">{mapError}</p>
              </div>
            ) : (
              <div
                ref={mapContainerRef}
                className="h-[380px] w-full"
                aria-label="Interactive Map of Goan Heritage Sites"
              />
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline bg-paper px-4 py-2.5 font-mono text-[11px] text-ink-muted">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-terracotta" /> Temple
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-forest" /> Church / Mosque
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-gold" /> Fort
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-ink-muted" /> Archaeological
                </span>
              </div>
              <span>SRID 4326 • Goa Heritage Gazetteer Coordinates</span>
            </div>
          </div>

          {/* Active Monument Inspector Card */}
          <article className="flex flex-col gap-4 border border-hairline bg-paper p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-3">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-terracotta">
                <MapPin className="h-4 w-4" aria-hidden="true" />
                {activeMonument.plateNumber} • {activeMonument.coordinatesLabel}
              </div>
              <EvidenceBadge status={activeMonument.verificationStatus} />
            </div>

            <div className="flex flex-col gap-2">
              <h2 className="font-serif text-3xl font-semibold text-ink">
                {activeMonument.name}
              </h2>
              <p className="font-mono text-xs text-forest">
                {activeMonument.region} • {activeMonument.periodLabel}
              </p>
              <p className="text-sm leading-relaxed text-ink-muted">
                {activeMonument.summary}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <BookmarkButton slug={activeMonument.slug} name={activeMonument.name} />
              <Link
                href={`/library?itinerary=${activeMonument.slug}`}
                className="inline-flex items-center gap-1.5 border border-hairline bg-ivory px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-forest transition-colors hover:border-forest"
              >
                Start itinerary here
              </Link>
              {filtered.length >= 2 ? (
                <Link
                  href={`/library?itinerary=${filtered.map((m) => m.slug).join(",")}`}
                  className="inline-flex items-center gap-1.5 border border-hairline bg-ivory px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-forest transition-colors hover:border-forest"
                >
                  Itinerary from filtered ({filtered.length})
                </Link>
              ) : null}
            </div>

            <div className="flex flex-col gap-2 border-t border-hairline pt-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                Straight-line distances from here
              </p>
              <ul className="grid gap-1.5 sm:grid-cols-2">
                {distancesFromActive.map(({ monument, distanceKm, direction }) => (
                  <li key={monument.slug}>
                    <button
                      type="button"
                      onClick={() => handleSelectMonument(monument)}
                      className="flex w-full items-baseline justify-between gap-2 border border-hairline bg-ivory px-2.5 py-1.5 text-left transition-colors hover:border-forest"
                    >
                      <span className="truncate text-xs font-medium text-ink">
                        {monument.name}
                      </span>
                      <span className="shrink-0 font-mono text-[10px] text-terracotta">
                        {formatDistance(distanceKm)} {direction}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-4">
              <div className="flex flex-wrap gap-2">
                {activeMonument.significanceTags.map((tag) => (
                  <span
                    key={tag}
                    className="border border-hairline bg-ivory px-2.5 py-1 font-mono text-[11px] text-forest"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <Link
                href={`/monuments/${activeMonument.slug}`}
                className="inline-flex items-center gap-2 border border-forest bg-forest px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-paper transition-colors hover:bg-forest-deep"
              >
                Open Monument Dossier
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
