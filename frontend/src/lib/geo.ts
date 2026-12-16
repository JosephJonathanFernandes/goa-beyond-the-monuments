import type { BaselineMonument } from "@/lib/heritage-data";

/** Geographic helpers. All distances are straight-line (haversine) —
 *  honest overviews of separation, never road distance or travel time. */

export interface LatLon {
  latitude: number;
  longitude: number;
}

const EARTH_RADIUS_KM = 6371.0088;

function toRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/** Great-circle distance in kilometres between two coordinates. */
export function haversineKm(a: LatLon, b: LatLon): number {
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Initial bearing from `from` to `to`, in degrees (0 = north). */
export function bearingDegrees(from: LatLon, to: LatLon): number {
  const y = Math.sin(toRad(to.longitude - from.longitude)) * Math.cos(toRad(to.latitude));
  const x =
    Math.cos(toRad(from.latitude)) * Math.sin(toRad(to.latitude)) -
    Math.sin(toRad(from.latitude)) *
      Math.cos(toRad(to.latitude)) *
      Math.cos(toRad(to.longitude - from.longitude));
  return (Math.atan2(y, x) * 180) / Math.PI;
}

const CARDINALS = [
  "north",
  "north-east",
  "east",
  "south-east",
  "south",
  "south-west",
  "west",
  "north-west",
] as const;

/** Cardinal direction label for a bearing in degrees. */
export function cardinalDirection(bearing: number): string {
  const normalized = ((bearing % 360) + 360) % 360;
  return CARDINALS[Math.round(normalized / 45) % 8];
}

/** Human-readable distance: metres under 1 km, else kilometres. */
export function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)} m`;
  }
  return `${km.toFixed(1)} km`;
}

export interface RouteStop {
  monument: BaselineMonument;
  /** Straight-line leg from the previous stop (or the start point). */
  legKm: number;
  /** Running straight-line total up to and including this stop. */
  cumulativeKm: number;
}

/**
 * Nearest-neighbour ordering of the given monuments, starting from `start`
 * (a monument slug, or arbitrary coordinates such as the visitor's own
 * location when supplied via `startPoint`).
 */
export function nearestNeighbourRoute(
  monuments: BaselineMonument[],
  options: { startSlug?: string; startPoint?: LatLon } = {}
): RouteStop[] {
  const remaining = [...monuments];
  let current: LatLon | null = options.startPoint ?? null;

  if (!current && options.startSlug) {
    const start = remaining.find((m) => m.slug === options.startSlug);
    if (start) current = start;
  }

  const stops: RouteStop[] = [];
  let cumulative = 0;

  while (remaining.length > 0) {
    let nextIndex = 0;
    if (current) {
      let best = Infinity;
      remaining.forEach((candidate, index) => {
        const distance = haversineKm(current as LatLon, candidate);
        if (distance < best) {
          best = distance;
          nextIndex = index;
        }
      });
    }
    const [next] = remaining.splice(nextIndex, 1);
    const legKm = current ? haversineKm(current, next) : 0;
    cumulative += legKm;
    stops.push({ monument: next, legKm, cumulativeKm: cumulative });
    current = next;
  }

  return stops;
}

/** Google Maps route URL through the given stops (coordinates only). */
export function googleMapsRouteUrl(stops: RouteStop[]): string {
  if (stops.length === 0) return "https://www.google.com/maps/dir/";
  const points = stops.map(
    (stop) => `${stop.monument.latitude},${stop.monument.longitude}`
  );
  const params = new URLSearchParams({ api: "1" });
  params.set("destination", points[points.length - 1]);
  if (points.length > 2) {
    params.set("waypoints", points.slice(0, -1).join("|"));
  } else if (points.length === 2) {
    params.set("origin", points[0]);
  }
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

/** Google Maps single-leg directions from one coordinate to a monument. */
export function googleMapsLegUrl(from: LatLon, monument: BaselineMonument): string {
  const params = new URLSearchParams({
    api: "1",
    origin: `${from.latitude},${from.longitude}`,
    destination: `${monument.latitude},${monument.longitude}`,
  });
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}
