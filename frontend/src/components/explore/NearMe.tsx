"use client";

import { Compass, LocateFixed, Navigation } from "lucide-react";
import { useMemo, useState } from "react";
import { BASELINE_MONUMENTS } from "@/lib/heritage-data";
import {
  bearingDegrees,
  cardinalDirection,
  formatDistance,
  haversineKm,
  type LatLon,
} from "@/lib/geo";

interface NearMeProps {
  onSelect: (slug: string) => void;
  activeSlug: string;
}

type NearState =
  | { status: "idle" }
  | { status: "locating" }
  | { status: "denied"; message: string }
  | { status: "ready"; point: LatLon; accuracy: number | null };

/**
 * Field mode: sorts the atlas by straight-line distance from the visitor.
 * Coordinates are computed on-device and never leave the browser.
 */
export function NearMe({ onSelect, activeSlug }: NearMeProps) {
  const [state, setState] = useState<NearState>({ status: "idle" });

  const ranked = useMemo(() => {
    if (state.status !== "ready") return [];
    return BASELINE_MONUMENTS.map((monument) => ({
      monument,
      distanceKm: haversineKm(state.point, monument),
      direction: cardinalDirection(bearingDegrees(state.point, monument)),
    })).sort((a, b) => a.distanceKm - b.distanceKm);
  }, [state]);

  function locate() {
    if (!("geolocation" in navigator)) {
      setState({
        status: "denied",
        message: "This browser cannot share location. Field mode needs device location.",
      });
      return;
    }
    setState({ status: "locating" });
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setState({
          status: "ready",
          point: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          },
          accuracy:
            typeof position.coords.accuracy === "number"
              ? position.coords.accuracy
              : null,
        });
      },
      (error) => {
        setState({
          status: "denied",
          message:
            error.code === error.PERMISSION_DENIED
              ? "Location permission was declined. Field mode stays off — the atlas works exactly as before."
              : "Location is currently unavailable. Please try again outdoors.",
        });
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  return (
    <div className="flex flex-col gap-3 border border-hairline bg-paper p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-terracotta">
          <Compass className="h-4 w-4" aria-hidden="true" />
          Field mode — nearest first
        </p>
        <button
          type="button"
          onClick={locate}
          disabled={state.status === "locating"}
          aria-live="polite"
          className="inline-flex items-center gap-1.5 border border-forest/30 bg-ivory px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-forest transition-colors hover:bg-forest hover:text-paper disabled:cursor-not-allowed disabled:opacity-50"
        >
          <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
          {state.status === "locating"
            ? "Locating…"
            : state.status === "ready"
              ? "Update my location"
              : "Find sites near me"}
        </button>
      </div>

      {state.status === "denied" ? (
        <p role="status" className="text-sm leading-relaxed text-ink-muted">
          {state.message}
        </p>
      ) : state.status === "ready" ? (
        <>
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
            Straight-line distances from you
            {state.accuracy ? ` · position ±${Math.round(state.accuracy)} m` : ""} ·
            computed on this device
          </p>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {ranked.map(({ monument, distanceKm, direction }, index) => {
              const active = monument.slug === activeSlug;
              return (
                <li key={monument.slug}>
                  <button
                    type="button"
                    onClick={() => onSelect(monument.slug)}
                    aria-pressed={active}
                    className={`flex w-full flex-col items-start gap-1 border p-3 text-left transition-colors ${
                      active
                        ? "border-forest bg-forest text-paper"
                        : "border-hairline bg-ivory text-ink hover:border-forest/50"
                    }`}
                  >
                    <span
                      className={`font-mono text-[10px] uppercase tracking-[0.12em] ${
                        active ? "text-gold" : "text-terracotta"
                      }`}
                    >
                      {index + 1}. {formatDistance(distanceKm)} {direction}
                    </span>
                    <span className="font-serif text-base font-semibold leading-snug">
                      {monument.name}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-mono text-[10px] ${
                        active ? "text-ivory/75" : "text-ink-muted"
                      }`}
                    >
                      <Navigation className="h-3 w-3" aria-hidden="true" />
                      {direction} · {monument.taluka}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <p className="text-sm leading-relaxed text-ink-muted">
          Standing in Goa? Field mode sorts every site by straight-line
          distance and direction from you — select one to fly the map there.
          Your coordinates never leave this device.
        </p>
      )}
    </div>
  );
}
