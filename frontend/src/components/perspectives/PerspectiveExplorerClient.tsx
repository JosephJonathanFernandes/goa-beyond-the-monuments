"use client";

import Link from "next/link";
import { HelpCircle, Scale } from "lucide-react";
import { useMemo, useState } from "react";
import { ClaimInspectorPanel } from "@/components/evidence/ClaimInspectorPanel";
import { ListenDossier } from "@/components/monuments/ListenDossier";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import {
  CURATED_CLAIMS,
  CURATED_PERSPECTIVES,
  VerificationStatus,
} from "@/lib/heritage-data";

const LENS_FILTERS: { id: "all" | VerificationStatus; label: string }[] = [
  { id: "all", label: "All Claims" },
  { id: "verified", label: "Verified" },
  { id: "scholarly_interpretation", label: "Scholarly Interpretation" },
  { id: "oral_tradition", label: "Oral Tradition" },
  { id: "evidence_gap", label: "Evidence Gaps" },
];

export function PerspectiveExplorerClient() {
  const [selectedPerspectiveSlug, setSelectedPerspectiveSlug] = useState(
    CURATED_PERSPECTIVES[0].slug
  );
  const [lensFilter, setLensFilter] = useState<"all" | VerificationStatus>("all");
  const [selectedClaimId, setSelectedClaimId] = useState<string>(
    CURATED_PERSPECTIVES[0].claimLinks[0].claimIdentifier
  );

  const perspective =
    CURATED_PERSPECTIVES.find((p) => p.slug === selectedPerspectiveSlug) ??
    CURATED_PERSPECTIVES[0];

  const mappedClaims = useMemo(() => {
    return perspective.claimLinks
      .map((link) => {
        const claim = CURATED_CLAIMS.find(
          (c) => c.claimIdentifier === link.claimIdentifier
        );
        return claim ? { interpretationLabel: link.interpretationLabel, claim } : null;
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .filter(
        (item) => lensFilter === "all" || item.claim.verificationStatus === lensFilter
      );
  }, [perspective, lensFilter]);

  const activeClaim =
    mappedClaims.find((m) => m.claim.claimIdentifier === selectedClaimId)?.claim ??
    mappedClaims[0]?.claim ??
    null;

  function handleSelectPerspective(slug: string) {
    setSelectedPerspectiveSlug(slug);
    setLensFilter("all");
    const next = CURATED_PERSPECTIVES.find((p) => p.slug === slug);
    if (next && next.claimLinks[0]) {
      setSelectedClaimId(next.claimLinks[0].claimIdentifier);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Subject Selector */}
      <div
        role="tablist"
        aria-label="Historical perspective dossiers"
        className="grid gap-3 md:grid-cols-2 lg:grid-cols-4"
      >
        {CURATED_PERSPECTIVES.map((item, idx) => {
          const active = item.slug === perspective.slug;
          return (
            <button
              key={item.slug}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectPerspective(item.slug)}
              className={`flex flex-col items-start gap-1.5 border p-4 text-left transition-colors ${
                active
                  ? "border-forest bg-forest text-paper"
                  : "border-hairline bg-paper text-ink hover:border-forest"
              }`}
            >
              <span
                className={`font-mono text-[10px] uppercase tracking-[0.16em] ${
                  active ? "text-gold" : "text-terracotta"
                }`}
              >
                DOSSIER 0{idx + 1} • {item.claimLinks.length} CLAIMS
              </span>
              <span className="font-serif text-lg font-semibold leading-snug">
                {item.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Established Facts vs. Open Questions */}
      <div className="grid gap-6 border border-hairline bg-paper p-6 sm:p-8 lg:grid-cols-12">
        <div className="flex flex-col gap-3 lg:col-span-7">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-forest">
            <Scale className="h-4 w-4 text-terracotta" aria-hidden="true" />
            Established Historical Facts
          </div>
          <h2 className="font-serif text-3xl font-semibold text-ink">{perspective.title}</h2>
          <p className="text-sm leading-relaxed text-ink-muted">
            {perspective.subjectSummary}
          </p>
          <p className="border-l-2 border-forest pl-4 text-sm leading-relaxed text-ink">
            {perspective.establishedFacts}
          </p>
        </div>

        <div className="flex flex-col justify-between gap-3 border-t border-hairline pt-5 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-terracotta">
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
              Open Historical Questions
            </div>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              {perspective.openQuestions}
            </p>
            <div className="mt-4">
              <ListenDossier
                tone="light"
                title={perspective.title}
                paragraphs={[
                  perspective.subjectSummary,
                  `Established facts. ${perspective.establishedFacts}`,
                  `Open questions. ${perspective.openQuestions}`,
                ]}
              />
            </div>
          </div>
          <p className="font-mono text-[11px] text-forest">
            Click any claim card below to inspect attached institutional, scholarly, or oral
            sources.
          </p>
        </div>
      </div>

      {/* Epistemic Lens Filter + Split Claim List & Source Inspector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-serif text-2xl font-semibold text-ink">
          Claims, Interpretations &amp; Evidence Gaps
        </h3>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter claims by lens">
          {LENS_FILTERS.map((f) => {
            const active = lensFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setLensFilter(f.id)}
                className={`border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                  active
                    ? "border-forest bg-forest text-paper"
                    : "border-hairline bg-paper text-ink-muted hover:border-forest"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-6">
          {mappedClaims.length === 0 ? (
            <div className="border border-hairline bg-paper p-8 text-center text-sm text-ink-muted">
              No claims in this dossier match the selected epistemic lens.
            </div>
          ) : (
            mappedClaims.map(({ interpretationLabel, claim }) => {
              const selected = activeClaim?.claimIdentifier === claim.claimIdentifier;
              return (
                <div
                  key={claim.claimIdentifier}
                  className={`flex flex-col gap-3 border p-5 transition-colors ${
                    selected
                      ? "border-terracotta bg-paper ring-2 ring-terracotta/20"
                      : "border-hairline bg-paper/70 hover:border-forest"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedClaimId(claim.claimIdentifier)}
                    aria-pressed={selected}
                    className="flex w-full flex-col items-start gap-3 text-left"
                  >
                    <div className="flex w-full flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs uppercase tracking-[0.14em] text-terracotta">
                        {interpretationLabel}
                      </span>
                      <EvidenceBadge status={claim.verificationStatus} />
                    </div>
                    <p className="font-serif text-lg leading-snug text-ink">{claim.claimText}</p>
                    <span className="font-mono text-[11px] text-forest">
                      {claim.claimIdentifier} • {claim.sourceLinks.length} source link(s)
                    </span>
                  </button>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-hairline pt-3">
                    <Link
                      href={`/sources?claim=${claim.claimIdentifier}`}
                      className="font-mono text-[10px] uppercase tracking-[0.1em] text-forest hover:text-terracotta hover:underline"
                    >
                      Inspect in evidence registry
                    </Link>
                    {claim.monumentSlug ? (
                      <Link
                        href={`/monuments/${claim.monumentSlug}/evidence`}
                        className="font-mono text-[10px] uppercase tracking-[0.1em] text-forest hover:text-terracotta hover:underline"
                      >
                        Dossier evidence
                      </Link>
                    ) : null}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="lg:col-span-6">
          <ClaimInspectorPanel claim={activeClaim} />
        </div>
      </div>
    </div>
  );
}
