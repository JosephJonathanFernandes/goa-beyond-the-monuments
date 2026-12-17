"use client";

/* eslint-disable react-hooks/immutability -- MapLibre receives only freshly built coordinate arrays and primitive copies; it never mutates props. */

import "maplibre-gl/dist/maplibre-gl.css";
import Link from "next/link";
import { MapPin, Navigation } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { BaselineMonument } from "@/lib/heritage-data";
import type { StyleSpecification } from "maplibre-gl";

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

type MapSite = Pick<
  BaselineMonument,
  "slug" | "name" | "plateNumber" | "category" | "latitude" | "longitude"
>;

interface DossierMapProps {
  monument: MapSite;
  related: MapSite[];
}

function markerColor(category: string): string {
  switch (category) {
    case "Temple":
      return "#A44E36";
    case "Church":
      return "#1B3B2B";
    case "Fort":
      return "#B89146";
    case "Mosque":
      return "#2F6B52";
    default:
      return "#57524A";
  }
}

/**
 * Mini locator map: this monument filled, its recorded neighbours as
 * clickable markers. Falls back to plain links if WebGL is unavailable.
 */
export function DossierMap({ monument, related }: DossierMapProps) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [mapError, setMapError] = useState<string | null>(null);
  const mainName = monument.name;
  const mainSlug = monument.slug;
  const mainCategory = monument.category;
  const monumentLat = monument.latitude;
  const monumentLon = monument.longitude;

  useEffect(() => {
    let cancelled = false;
    let map: { remove: () => void } | null = null;

    async function init() {
      if (!containerRef.current) return;
      try {
        const { Map: MapLibreMap, Marker, NavigationControl, LngLatBounds } =
          await import("maplibre-gl");
        if (cancelled || !containerRef.current) return;

        const created = new MapLibreMap({
          container: containerRef.current,
          style: RASTER_STYLE,
          center: [monumentLon, monumentLat],
          zoom: 10.5,
          attributionControl: { compact: true },
        });
        map = created;
        created.addControl(new NavigationControl({ showCompass: false }), "top-right");

        const bounds = new LngLatBounds(
          [monumentLon, monumentLat],
          [monumentLon, monumentLat]
        );

        const makeMarker = (
          name: string,
          slug: string,
          category: string,
          siteLat: number,
          siteLon: number,
          isMain: boolean
        ) => {
          const el = document.createElement(isMain ? "div" : "button");
          if (!isMain) {
            (el as HTMLButtonElement).type = "button";
            el.setAttribute("aria-label", `Open ${name}`);
            el.addEventListener("click", () => router.push(`/monuments/${slug}`));
          }
          el.title = isMain ? `${name} (this dossier)` : name;
          el.style.width = isMain ? "20px" : "15px";
          el.style.height = isMain ? "20px" : "15px";
          el.style.borderRadius = "9999px";
          el.style.backgroundColor = markerColor(category);
          el.style.border = "3px solid #FBF8F1";
          el.style.boxShadow = "0 0 0 2px rgba(23,58,43,0.45)";
          el.style.cursor = isMain ? "default" : "pointer";
          new Marker({ element: el as HTMLElement })
            .setLngLat([siteLon, siteLat])
            .addTo(created);
          bounds.extend([siteLon, siteLat]);
        };

        makeMarker(mainName, mainSlug, mainCategory, monumentLat, monumentLon, true);
        related.forEach((site) =>
          makeMarker(site.name, site.slug, site.category, site.latitude, site.longitude, false)
        );

        if (related.length > 0) {
          created.fitBounds(bounds, { padding: 42, maxZoom: 12, duration: 0 });
        }

        created.on("error", () => {
          if (!cancelled) {
            setMapError("Map tiles could not be loaded. The linked sites below remain available.");
          }
        });
      } catch {
        if (!cancelled) {
          setMapError("Interactive map unavailable here — the site list below still links every dossier.");
        }
      }
    }

    void init();
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [mainName, mainSlug, mainCategory, monumentLat, monumentLon, related, router]);

  return (
    <div className="flex flex-col gap-3 border-t border-hairline pt-4 print:hidden">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-forest">
          <MapPin className="h-3.5 w-3.5 text-terracotta" aria-hidden="true" />
          Where it sits
        </p>
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${monument.latitude},${monument.longitude}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.1em] text-forest hover:text-terracotta"
        >
          <Navigation className="h-3 w-3" aria-hidden="true" />
          Directions
        </a>
      </div>

      {mapError ? (
        <p role="status" className="border border-dashed border-hairline bg-ivory/60 p-4 text-xs leading-relaxed text-ink-muted">
          {mapError}
        </p>
      ) : (
        <div
          ref={containerRef}
          className="h-56 w-full border border-hairline bg-linen"
          aria-label={`Map showing ${monument.name} and its connected heritage sites`}
        />
      )}

      <p className="font-mono text-[10px] leading-relaxed text-ink-muted">
        Filled marker: this dossier. Ringed markers: connected sites — select
        one to open it. Coordinates as published in the record.
      </p>

      {related.length > 0 ? (
        <ul className="flex flex-wrap gap-1.5">
          {related.map((site) => (
            <li key={site.slug}>
              <Link
                href={`/monuments/${site.slug}`}
                className="inline-block border border-hairline bg-ivory px-2 py-1 font-mono text-[10px] text-forest transition-colors hover:border-forest"
              >
                {site.plateNumber} · {site.name}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
