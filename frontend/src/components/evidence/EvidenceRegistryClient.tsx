"use client";

/* eslint-disable react-hooks/set-state-in-effect -- Shareable registry state is read from the URL after mount so /sources stays statically prerendered. */

import { RotateCcw, Search, ShieldAlert } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ClaimInspectorPanel } from "@/components/evidence/ClaimInspectorPanel";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import {
  BASELINE_MONUMENTS,
  CURATED_CLAIMS,
  EVIDENCE_CATEGORIES,
  VerificationStatus,
} from "@/lib/heritage-data";

const STATUSES: Array<"all" | VerificationStatus> = [
  "all",
  "verified",
  "scholarly_interpretation",
  "oral_tradition",
  "evidence_gap",
  "placeholder_pending",
];

export function EvidenceRegistryClient() {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | VerificationStatus>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [monumentFilter, setMonumentFilter] = useState<string>("all");
  const [relationFilter, setRelationFilter] = useState<string>("all");
  const [selectedClaimId, setSelectedClaimId] = useState<string>(
    CURATED_CLAIMS[0].claimIdentifier
  );
  const [ready, setReady] = useState(false);

  const monumentOptions = useMemo(() => {
    const slugs = new Set<string>();
    for (const claim of CURATED_CLAIMS) {
      if (claim.monumentSlug) slugs.add(claim.monumentSlug);
    }
    return BASELINE_MONUMENTS.filter((m) => slugs.has(m.slug));
  }, []);

  const relationOptions = useMemo(() => {
    const relations = new Set<string>();
    for (const claim of CURATED_CLAIMS) {
      for (const link of claim.sourceLinks) relations.add(link.relation);
    }
    return [...relations].sort();
  }, []);

  // Read deep-link state (e.g. /sources?claim=CLM-TS-001&relation=supports).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q");
    const status = params.get("status");
    const category = params.get("category");
    const monument = params.get("monument");
    const relation = params.get("relation");
    const claim = params.get("claim");

    if (q) setQuery(q);
    if (status && STATUSES.includes(status as (typeof STATUSES)[number])) {
      setStatusFilter(status as "all" | VerificationStatus);
    }
    if (category && EVIDENCE_CATEGORIES.some((c) => c.id === category)) {
      setCategoryFilter(category);
    }
    if (monument && BASELINE_MONUMENTS.some((m) => m.slug === monument)) {
      setMonumentFilter(monument);
    }
    if (relation && relationOptions.includes(relation)) {
      setRelationFilter(relation);
    }
    if (claim && CURATED_CLAIMS.some((c) => c.claimIdentifier === claim)) {
      setSelectedClaimId(claim);
    }
    setReady(true);
  }, [relationOptions]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CURATED_CLAIMS.filter((claim) => {
      if (statusFilter !== "all" && claim.verificationStatus !== statusFilter) {
        return false;
      }
      if (categoryFilter !== "all" && claim.evidenceCategory !== categoryFilter) {
        return false;
      }
      if (monumentFilter !== "all" && claim.monumentSlug !== monumentFilter) {
        return false;
      }
      if (
        relationFilter !== "all" &&
        !claim.sourceLinks.some((link) => link.relation === relationFilter)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        claim.claimIdentifier.toLowerCase().includes(q) ||
        claim.claimText.toLowerCase().includes(q) ||
        claim.epistemicNote.toLowerCase().includes(q)
      );
    });
  }, [query, statusFilter, categoryFilter, monumentFilter, relationFilter]);

  const activeClaim =
    filtered.find((c) => c.claimIdentifier === selectedClaimId) ?? filtered[0] ?? null;

  // Mirror the registry view (and inspected claim) into the URL for sharing.
  useEffect(() => {
    if (!ready) return;
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (categoryFilter !== "all") params.set("category", categoryFilter);
    if (monumentFilter !== "all") params.set("monument", monumentFilter);
    if (relationFilter !== "all") params.set("relation", relationFilter);
    if (activeClaim) params.set("claim", activeClaim.claimIdentifier);
    const search = params.toString();
    const nextUrl = `${window.location.pathname}${search ? `?${search}` : ""}`;
    if (nextUrl !== `${window.location.pathname}${window.location.search}`) {
      window.history.replaceState(null, "", nextUrl);
    }
  }, [
    ready,
    query,
    statusFilter,
    categoryFilter,
    monumentFilter,
    relationFilter,
    activeClaim,
  ]);

  function resetFilters() {
    setQuery("");
    setStatusFilter("all");
    setCategoryFilter("all");
    setMonumentFilter("all");
    setRelationFilter("all");
    setSelectedClaimId(CURATED_CLAIMS[0].claimIdentifier);
  }

  const gapCount = useMemo(
    () => CURATED_CLAIMS.filter((c) => c.verificationStatus === "evidence_gap").length,
    []
  );

  const hasActiveFilters =
    query ||
    statusFilter !== "all" ||
    categoryFilter !== "all" ||
    monumentFilter !== "all" ||
    relationFilter !== "all";

  return (
    <section className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.16em] text-terracotta">
            Claim Provenance &amp; Knowledge Gap Registry
          </span>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-ink">
            Inspect Individual Claims &amp; Documented Gaps
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === "evidence_gap" ? "all" : "evidence_gap")}
          className={`inline-flex items-center gap-2 border px-4 py-2 font-mono text-xs uppercase tracking-wider transition-colors ${
            statusFilter === "evidence_gap"
              ? "border-terracotta bg-terracotta text-paper"
              : "border-hairline bg-paper text-ink hover:border-terracotta"
          }`}
        >
          <ShieldAlert className="h-4 w-4" aria-hidden="true" />
          Knowledge Gaps Only ({gapCount})
        </button>
      </div>

      {/* Filter Bar */}
      <div className="grid gap-4 border border-hairline bg-paper p-5 lg:grid-cols-12">
        <div className="relative lg:col-span-4">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <label htmlFor="claim-registry-search" className="sr-only">
            Search claims by ID or text
          </label>
          <input
            id="claim-registry-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search claim ID (CLM-*, GAP-*) or text..."
            className="w-full border border-hairline bg-ivory py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted"
          />
        </div>

        <select
          aria-label="Filter by monument"
          value={monumentFilter}
          onChange={(e) => setMonumentFilter(e.target.value)}
          className="border border-hairline bg-ivory px-3 py-2 text-xs text-ink lg:col-span-2"
        >
          <option value="all">Monument: All</option>
          {monumentOptions.map((m) => (
            <option key={m.slug} value={m.slug}>
              {m.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by verification status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as "all" | VerificationStatus)}
          className="border border-hairline bg-ivory px-3 py-2 text-xs text-ink lg:col-span-2"
        >
          <option value="all">Status: All ({CURATED_CLAIMS.length})</option>
          <option value="verified">Verified Baseline</option>
          <option value="scholarly_interpretation">Scholarly Interpretation</option>
          <option value="oral_tradition">Oral Tradition</option>
          <option value="evidence_gap">Evidence Gap</option>
          <option value="placeholder_pending">Citation Pending</option>
        </select>

        <select
          aria-label="Filter by evidence category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="border border-hairline bg-ivory px-3 py-2 text-xs text-ink lg:col-span-2"
        >
          <option value="all">Evidence Category: All</option>
          {EVIDENCE_CATEGORIES.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by source relation"
          value={relationFilter}
          onChange={(e) => setRelationFilter(e.target.value)}
          className="border border-hairline bg-ivory px-3 py-2 text-xs text-ink lg:col-span-2"
        >
          <option value="all">Source relation: All</option>
          {relationOptions.map((relation) => (
            <option key={relation} value={relation}>
              {relation}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
          {filtered.length} of {CURATED_CLAIMS.length} claims
          {activeClaim ? ` · inspecting ${activeClaim.claimIdentifier}` : ""}
        </p>
        {hasActiveFilters ? (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-forest hover:text-terracotta"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset filters
          </button>
        ) : null}
      </div>

      {/* Claims List + Inspector */}
      <div className="grid items-start gap-8 lg:grid-cols-12">
        <div className="flex max-h-[600px] flex-col gap-3 overflow-y-auto pr-1 lg:col-span-6">
          {filtered.length === 0 ? (
            <div className="border border-hairline bg-paper p-8 text-center">
              <p className="text-sm text-ink-muted">No claims match the selected filters.</p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 inline-flex items-center gap-1.5 border border-forest/30 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-forest transition-colors hover:bg-forest hover:text-paper"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset filters
              </button>
            </div>
          ) : (
            filtered.map((claim) => {
              const selected = activeClaim?.claimIdentifier === claim.claimIdentifier;
              return (
                <button
                  key={claim.claimIdentifier}
                  type="button"
                  onClick={() => setSelectedClaimId(claim.claimIdentifier)}
                  aria-pressed={selected}
                  className={`flex flex-col items-start gap-2 border p-4 text-left transition-colors ${
                    selected
                      ? "border-terracotta bg-paper ring-2 ring-terracotta/20"
                      : "border-hairline bg-paper/75 hover:border-forest"
                  }`}
                >
                  <div className="flex w-full flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-terracotta">
                      {claim.claimIdentifier}
                    </span>
                    <EvidenceBadge status={claim.verificationStatus} />
                  </div>
                  <p className="text-sm leading-relaxed text-ink">{claim.claimText}</p>
                  <span className="font-mono text-[11px] text-ink-muted">
                    {claim.evidenceCategory} • {claim.sourceLinks.length} source(s)
                    {claim.sourceLinks.length > 0
                      ? ` • ${[...new Set(claim.sourceLinks.map((l) => l.relation))].join(", ")}`
                      : ""}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="lg:col-span-6">
          <ClaimInspectorPanel claim={activeClaim} />
        </div>
      </div>
    </section>
  );
}
