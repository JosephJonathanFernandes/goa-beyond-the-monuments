"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, Calendar, ExternalLink } from "lucide-react";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import {
  BASELINE_MONUMENTS,
  CURATED_SOURCES,
  FullClaimRecord,
} from "@/lib/heritage-data";

const RELATION_STYLES = {
  supports: "border-forest/30 bg-forest/10 text-forest",
  conflicts: "border-terracotta/40 bg-terracotta/10 text-terracotta",
  contextualizes: "border-gold/45 bg-gold/15 text-ink",
} as const;

interface ClaimInspectorPanelProps {
  claim: FullClaimRecord | null;
}

export function ClaimInspectorPanel({ claim }: ClaimInspectorPanelProps) {
  if (!claim) {
    return (
      <div className="border border-hairline bg-paper p-8 text-center">
        <p className="font-serif text-xl text-ink">Select a claim to inspect its provenance.</p>
      </div>
    );
  }

  const monument = claim.monumentSlug
    ? BASELINE_MONUMENTS.find((m) => m.slug === claim.monumentSlug)
    : undefined;

  return (
    <aside
      aria-label="Claim source provenance inspector"
      className="flex flex-col gap-5 border border-hairline bg-paper p-6 sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-4">
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-terracotta">
          {claim.claimIdentifier} • {claim.evidenceCategory}
        </span>
        <EvidenceBadge status={claim.verificationStatus} />
      </div>

      <p className="font-serif text-xl font-medium leading-snug text-ink sm:text-2xl">
        {claim.claimText}
      </p>

      <div className="border-l-2 border-forest pl-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-forest">
          Epistemic &amp; Methodological Note
        </p>
        <p className="mt-1 text-sm leading-relaxed text-ink-muted">{claim.epistemicNote}</p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-hairline py-3 font-mono text-xs text-ink-muted">
        <span className="inline-flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5 text-terracotta" aria-hidden="true" />
          Last reviewed: {claim.lastReviewedDate}
        </span>
        {monument ? (
          <Link
            href={`/monuments/${monument.slug}`}
            className="inline-flex items-center gap-1 text-forest hover:text-terracotta hover:underline"
          >
            {monument.name}
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        ) : null}
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-ink">
          <BookOpen className="h-4 w-4 text-terracotta" aria-hidden="true" />
          Attached Sources ({claim.sourceLinks.length})
        </div>

        {claim.sourceLinks.map((link) => {
          const src = CURATED_SOURCES.find((s) => s.sourceCode === link.sourceCode);
          if (!src) return null;
          const isExternalUrl = src.urlOrArchiveRef.startsWith("http");

          return (
            <div
              key={`${link.sourceCode}-${link.relation}`}
              className="flex flex-col gap-2 border border-hairline bg-ivory p-4 text-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-terracotta">
                  {src.sourceCode}
                </span>
                <span
                  className={`border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                    RELATION_STYLES[link.relation]
                  }`}
                >
                  {link.relation}
                </span>
              </div>

              <p className="font-serif text-lg font-semibold leading-snug text-ink">
                {src.title}
              </p>
              <p className="text-xs text-ink-muted">
                {src.authorOrInstitution} • {src.publicationDate}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 font-mono text-[11px] text-ink-muted">
                <span>
                  Page ref:{" "}
                  {link.pageReference ?? "Not yet verified against printed folio"}
                </span>
                {isExternalUrl ? (
                  <a
                    href={src.urlOrArchiveRef}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-forest hover:underline"
                  >
                    Reference Link
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                ) : (
                  <span>{src.archiveCollection}</span>
                )}
              </div>

              {src.colonialContextNote ? (
                <p className="border-t border-hairline pt-2 font-mono text-[11px] leading-relaxed text-forest">
                  Source context: {src.colonialContextNote}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
