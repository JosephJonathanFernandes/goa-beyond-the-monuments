import { createHash } from "node:crypto";
import {
  BASELINE_MONUMENTS,
  type BaselineMonument,
} from "@/lib/heritage-data";
import { dossierToJson, referencedSources } from "@/lib/dossier-export";
import { absoluteUrl } from "@/lib/site";

/**
 * Payload builders for the public Open Data API under /api.
 * Everything here is the same curated record the website renders —
 * no keys, no tracking, cacheable by design.
 */

export function apiJsonHeaders(): HeadersInit {
  return {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
  };
}

export function apiCsvHeaders(): HeadersInit {
  return {
    "Content-Type": "text/csv; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
  };
}

/**
 * Strong ETag (truncated SHA-256 of the exact body) plus dataset version
 * headers, so caches can revalidate cheaply and clients can tell when the
 * curated record has actually changed.
 */
export function apiVersionHeaders(body: string, recordCount?: number): HeadersInit {
  const etag = createHash("sha256").update(body).digest("hex").slice(0, 32);
  return {
    ETag: `"${etag}"`,
    "X-Data-Version": "1",
    ...(recordCount !== undefined ? { "X-Record-Count": String(recordCount) } : {}),
  };
}

/** True when the client already holds this exact body (If-None-Match). */
export function isNotModified(request: Request, versionHeaders: HeadersInit): boolean {
  const etag = (versionHeaders as Record<string, string>).ETag;
  const incoming = request.headers.get("if-none-match");
  return Boolean(etag && incoming && incoming.trim() === etag);
}

export interface MonumentQuery {
  q?: string | null;
  category?: string | null;
  taluka?: string | null;
  era?: string | null;
}

export function filterMonuments(query: MonumentQuery): BaselineMonument[] {
  const q = (query.q ?? "").trim().toLowerCase();
  return BASELINE_MONUMENTS.filter((m) => {
    if (query.category && m.category !== query.category) return false;
    if (query.taluka && m.taluka !== query.taluka) return false;
    if (query.era && m.eraTag !== query.era) return false;
    if (!q) return true;
    return (
      m.name.toLowerCase().includes(q) ||
      m.region.toLowerCase().includes(q) ||
      m.taluka.toLowerCase().includes(q) ||
      m.periodLabel.toLowerCase().includes(q) ||
      m.architecturalStyle.toLowerCase().includes(q) ||
      m.primaryMaterials.some((mat) => mat.toLowerCase().includes(q))
    );
  });
}

/** Compact list entry linking to the full single-monument record. */
export function monumentSummary(m: BaselineMonument) {
  return {
    slug: m.slug,
    plateNumber: m.plateNumber,
    name: m.name,
    category: m.category,
    taluka: m.taluka,
    region: m.region,
    eraTag: m.eraTag,
    periodLabel: m.periodLabel,
    architecturalStyle: m.architecturalStyle,
    latitude: m.latitude,
    longitude: m.longitude,
    verificationStatus: m.verificationStatus,
    claims: m.claims.length,
    sources: referencedSources(m).length,
    events: m.events.length,
    url: absoluteUrl(`/monuments/${m.slug}`),
    apiUrl: absoluteUrl(`/api/monuments/${m.slug}`),
  };
}

export function monumentsListPayload(query: MonumentQuery) {
  const filtered = filterMonuments(query);
  return {
    count: filtered.length,
    total: BASELINE_MONUMENTS.length,
    filters: {
      q: query.q ?? null,
      category: query.category ?? null,
      taluka: query.taluka ?? null,
      era: query.era ?? null,
    },
    monuments: filtered.map(monumentSummary),
  };
}

/** Full single-monument record (same payload as the JSON download). */
export function monumentPayload(m: BaselineMonument): unknown {
  return JSON.parse(dossierToJson(m)) as unknown;
}
