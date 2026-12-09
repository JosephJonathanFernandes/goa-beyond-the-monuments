"use client";

import { Search, ShieldAlert } from "lucide-react";
import { useMemo, useState } from "react";
import { ClaimInspectorPanel } from "@/components/evidence/ClaimInspectorPanel";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import {
  CURATED_CLAIMS,
  EVIDENCE_CATEGORIES,
  VerificationStatus,
} from "@/lib/heritage-data";

export function EvidenceRegistryClient() {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | VerificationStatus>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [selectedClaimId, setSelectedClaimId] = useState<string>(
    CURATED_CLAIMS[0].claimIdentifier
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CURATED_CLAIMS.filter((claim) => {
      if (statusFilter !== "all" && claim.verificationStatus !== statusFilter) {
        return false;
      }
      if (categoryFilter !== "all" && claim.evidenceCategory !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        claim.claimIdentifier.toLowerCase().includes(q) ||
        claim.claimText.toLowerCase().includes(q) ||
        claim.epistemicNote.toLowerCase().includes(q)
      );
    });
  }, [query, statusFilter, categoryFilter]);

  const activeClaim =
    filtered.find((c) => c.claimIdentifier === selectedClaimId) ?? filtered[0] ?? null;

  const gapCount = useMemo(
    () => CURATED_CLAIMS.filter((c) => c.verificationStatus === "evidence_gap").length,
    []
  );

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
        <div className="relative lg:col-span-5">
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
          aria-label="Filter by verification status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as "all" | VerificationStatus)}
          className="border border-hairline bg-ivory px-3 py-2 text-xs text-ink lg:col-span-3"
        >
          <option value="all">Status: All ({CURATED_CLAIMS.length})</option>
          <option value="verified">Verified Baseline</option>
          <option value="scholarly_interpretation">Scholarly Interpretation</option>
          <option value="oral_tradition">Oral Tradition</option>
          <option value="evidence_gap">Evidence Gap</option>
        </select>

        <select
          aria-label="Filter by evidence category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="border border-hairline bg-ivory px-3 py-2 text-xs text-ink lg:col-span-4"
        >
          <option value="all">Evidence Category: All</option>
          {EVIDENCE_CATEGORIES.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.label}
            </option>
          ))}
        </select>
      </div>

      {/* Claims List + Inspector */}
      <div className="grid items-start gap-8 lg:grid-cols-12">
        <div className="flex max-h-[600px] flex-col gap-3 overflow-y-auto pr-1 lg:col-span-6">
          {filtered.length === 0 ? (
            <div className="border border-hairline bg-paper p-8 text-center text-sm text-ink-muted">
              No claims match the selected filters.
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
