import { createHash } from "node:crypto";
import {
  BASELINE_MONUMENTS,
  CURATED_CLAIMS,
  CURATED_SOURCES,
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
  material?: string | null;
  status?: string | null;
  sort?: string | null;
  page?: string | null;
  perPage?: string | null;
}

const MONUMENT_SORTS = ["plate", "name", "period", "claims"] as const;
export type MonumentSort = (typeof MONUMENT_SORTS)[number];

export function parseMonumentSort(value: string | null | undefined): MonumentSort {
  return MONUMENT_SORTS.includes(value as MonumentSort) ? (value as MonumentSort) : "plate";
}

/** Bounded pagination: page ≥ 1, perPage clamped to 1–50 (default 8). */
export function parsePagination(
  pageParam: string | null | undefined,
  perPageParam: string | null | undefined
): { page: number; perPage: number } {
  const page = Math.max(1, Number.parseInt(pageParam ?? "1", 10) || 1);
  const rawPerPage = Number.parseInt(perPageParam ?? "8", 10) || 8;
  const perPage = Math.min(50, Math.max(1, rawPerPage));
  return { page, perPage };
}

export function sortMonuments(items: BaselineMonument[], sort: MonumentSort): BaselineMonument[] {
  const next = [...items];
  switch (sort) {
    case "name":
      next.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case "period":
      next.sort((a, b) => a.periodLabel.localeCompare(b.periodLabel));
      break;
    case "claims":
      next.sort((a, b) => b.claims.length - a.claims.length || a.plateNumber.localeCompare(b.plateNumber));
      break;
    default:
      next.sort((a, b) => a.plateNumber.localeCompare(b.plateNumber));
  }
  return next;
}

export function filterMonuments(query: MonumentQuery): BaselineMonument[] {
  const q = (query.q ?? "").trim().toLowerCase();
  const material = (query.material ?? "").trim().toLowerCase();
  return BASELINE_MONUMENTS.filter((m) => {
    if (query.category && m.category !== query.category) return false;
    if (query.taluka && m.taluka !== query.taluka) return false;
    if (query.era && m.eraTag !== query.era) return false;
    if (query.status && m.verificationStatus !== query.status) return false;
    if (material && !m.primaryMaterials.some((mat) => mat.toLowerCase().includes(material))) {
      return false;
    }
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
  const sort = parseMonumentSort(query.sort);
  const { page, perPage } = parsePagination(query.page, query.perPage);
  const filtered = sortMonuments(filterMonuments(query), sort);
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * perPage;
  const pageItems = filtered.slice(start, start + perPage);

  return {
    count: pageItems.length,
    total: filtered.length,
    totalAll: BASELINE_MONUMENTS.length,
    page: safePage,
    perPage,
    totalPages,
    sort,
    filters: {
      q: query.q ?? null,
      category: query.category ?? null,
      taluka: query.taluka ?? null,
      era: query.era ?? null,
      material: query.material ?? null,
      status: query.status ?? null,
    },
    monuments: pageItems.map(monumentSummary),
  };
}

/** Full single-monument record (same payload as the JSON download). */
export function monumentPayload(m: BaselineMonument): unknown {
  return JSON.parse(dossierToJson(m)) as unknown;
}

export interface ClaimsQuery {
  status?: string | null;
  category?: string | null;
  monument?: string | null;
  relation?: string | null;
  q?: string | null;
}

export function claimsPayload(query: ClaimsQuery) {
  const q = (query.q ?? "").trim().toLowerCase();
  const claims = CURATED_CLAIMS.filter((claim) => {
    if (query.status && claim.verificationStatus !== query.status) return false;
    if (query.category && claim.evidenceCategory !== query.category) return false;
    if (query.monument && claim.monumentSlug !== query.monument) return false;
    if (
      query.relation &&
      !claim.sourceLinks.some((link) => link.relation === query.relation)
    ) {
      return false;
    }
    if (!q) return true;
    return (
      claim.claimIdentifier.toLowerCase().includes(q) ||
      claim.claimText.toLowerCase().includes(q) ||
      claim.epistemicNote.toLowerCase().includes(q)
    );
  }).map((claim) => ({
    ...claim,
    dossierUrl: claim.monumentSlug
      ? absoluteUrl(`/monuments/${claim.monumentSlug}/evidence#${claim.claimIdentifier}`)
      : null,
    registryUrl: absoluteUrl(`/sources?claim=${claim.claimIdentifier}`),
  }));

  return {
    count: claims.length,
    total: CURATED_CLAIMS.length,
    filters: {
      status: query.status ?? null,
      category: query.category ?? null,
      monument: query.monument ?? null,
      relation: query.relation ?? null,
      q: query.q ?? null,
    },
    claims,
  };
}

export function sourcesPayload() {
  const byCode = new Map<string, { claims: string[]; monuments: string[] }>();
  for (const claim of CURATED_CLAIMS) {
    for (const link of claim.sourceLinks) {
      const entry = byCode.get(link.sourceCode) ?? { claims: [], monuments: [] };
      if (!entry.claims.includes(claim.claimIdentifier)) {
        entry.claims.push(claim.claimIdentifier);
      }
      if (claim.monumentSlug && !entry.monuments.includes(claim.monumentSlug)) {
        entry.monuments.push(claim.monumentSlug);
      }
      byCode.set(link.sourceCode, entry);
    }
  }

  return {
    count: CURATED_SOURCES.length,
    sources: CURATED_SOURCES.map((source) => {
      const usage = byCode.get(source.sourceCode) ?? { claims: [], monuments: [] };
      return {
        ...source,
        citedByClaims: usage.claims,
        citedByMonuments: usage.monuments,
        registryUrl: absoluteUrl(`/sources#src-${source.sourceCode}`),
      };
    }),
  };
}

export function materialsPayload() {
  const byMaterial = new Map<string, string[]>();
  for (const monument of BASELINE_MONUMENTS) {
    for (const material of monument.primaryMaterials) {
      const list = byMaterial.get(material) ?? [];
      list.push(monument.slug);
      byMaterial.set(material, list);
    }
  }

  return {
    count: byMaterial.size,
    materials: [...byMaterial.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([material, slugs]) => ({
        material,
        monuments: slugs,
        count: slugs.length,
        indexUrl: absoluteUrl(
          `/materials#${material.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`
        ),
      })),
  };
}

export interface GraphQuery {
  layer?: string | null;
  focus?: string | null;
}

export function graphPayload(query: GraphQuery) {
  const layer = query.layer ?? "related";
  const nodes = BASELINE_MONUMENTS.map((m) => ({
    slug: m.slug,
    name: m.name,
    plateNumber: m.plateNumber,
    category: m.category,
    eraTag: m.eraTag,
    latitude: m.latitude,
    longitude: m.longitude,
    claims: m.claims.length,
    url: absoluteUrl(`/monuments/${m.slug}`),
  }));

  const edges: Array<{ a: string; b: string; label: string }> = [];
  const seen = new Set<string>();
  const add = (a: string, b: string, label: string) => {
    if (a === b) return;
    const key = [a, b].sort().join("|");
    if (seen.has(key)) return;
    seen.add(key);
    edges.push({ a, b, label });
  };

  if (layer === "related") {
    for (const m of BASELINE_MONUMENTS) {
      for (const rel of m.relatedMonuments) add(m.slug, rel.relatedSlug, rel.relationshipType);
    }
  } else if (layer === "era") {
    const byEra = new Map<string, BaselineMonument[]>();
    for (const m of BASELINE_MONUMENTS) {
      const list = byEra.get(m.eraTag) ?? [];
      list.push(m);
      byEra.set(m.eraTag, list);
    }
    for (const [era, list] of byEra) {
      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) add(list[i].slug, list[j].slug, era);
      }
    }
  } else if (layer === "sources") {
    const bySource = new Map<string, BaselineMonument[]>();
    for (const m of BASELINE_MONUMENTS) {
      for (const source of referencedSources(m)) {
        const list = bySource.get(source.sourceCode) ?? [];
        list.push(m);
        bySource.set(source.sourceCode, list);
      }
    }
    for (const [code, list] of bySource) {
      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) add(list[i].slug, list[j].slug, code);
      }
    }
  }

  const focus =
    query.focus && BASELINE_MONUMENTS.some((m) => m.slug === query.focus)
      ? query.focus
      : null;
  const visibleEdges = focus
    ? edges.filter((edge) => edge.a === focus || edge.b === focus)
    : edges;
  const visibleSlugs = focus
    ? new Set([focus, ...visibleEdges.flatMap((edge) => [edge.a, edge.b])])
    : null;
  const visibleNodes = visibleSlugs
    ? nodes.filter((node) => visibleSlugs.has(node.slug))
    : nodes;

  return {
    layer,
    focus,
    nodes: visibleNodes,
    edges: visibleEdges,
    edgeCount: visibleEdges.length,
    nodeCount: visibleNodes.length,
  };
}
