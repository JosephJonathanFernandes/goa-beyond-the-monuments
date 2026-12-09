import type { Metadata } from "next";
import { EvidenceRegistryClient } from "@/components/evidence/EvidenceRegistryClient";
import { Container } from "@/components/ui/Container";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { CURATED_SOURCES, EVIDENCE_CATEGORIES } from "@/lib/heritage-data";

export const metadata: Metadata = {
  title: "Sources & Archives",
  description:
    "Transparent evidence classification, claim provenance registry, knowledge gaps, and curated bibliography for GOA: BEYOND THE MONUMENTS.",
};

export default function SourcesPage() {
  return (
    <div className="bg-ivory py-16">
      <Container className="flex flex-col gap-16">
        <SectionHeader
          eyebrow="Evidence & Source Transparency System"
          title="Sources, Archives & Provenance Registry"
          description="Rather than hiding scholarship behind a simplistic numeric reliability score, every claim records its exact evidence class, verification status, supporting or contextualizing references, and review date."
        />

        <EvidenceRegistryClient />

        <section className="flex flex-col gap-6 border-t border-hairline pt-14">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-3xl font-semibold text-ink">
              Curated Source Bibliography
            </h2>
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-terracotta">
              {CURATED_SOURCES.length} Registered Reference Records
            </span>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {CURATED_SOURCES.map((src) => (
              <article
                key={src.sourceCode}
                className="flex flex-col justify-between gap-3 border border-hairline bg-paper p-6"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-terracotta">
                      {src.sourceCode}
                    </span>
                    <span className="border border-hairline bg-ivory px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-forest">
                      {src.sourceCategory}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-ink">{src.title}</h3>
                  <p className="text-sm text-ink-muted">
                    {src.authorOrInstitution} • {src.publicationDate}
                  </p>
                  <p className="font-mono text-xs text-ink-muted">
                    Collection: {src.archiveCollection} • {src.licenseOrRights}
                  </p>
                </div>
                {src.colonialContextNote ? (
                  <p className="border-t border-hairline pt-3 font-mono text-xs leading-relaxed text-forest">
                    Context note: {src.colonialContextNote}
                  </p>
                ) : null}
              </article>
            ))}
          </div>
        </section>

        <div className="border border-hairline bg-forest p-6 text-ivory sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-2xl font-semibold text-paper">
              Zero Fabricated Citations Policy
            </h2>
            <EvidenceBadge status="verified" customLabel="Evidence Provenance Active" />
          </div>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ivory/85">
            Where exact archival folio numbers or printed page ranges have not been directly
            verified in person, page references remain explicitly marked unverified rather than
            guessed. New sources and claims can be submitted for human review through the
            Editorial CMS.
          </p>
        </div>

        <section className="flex flex-col gap-6">
          <h2 className="font-serif text-3xl font-semibold text-ink">
            Seven Recognized Evidence Categories
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            {EVIDENCE_CATEGORIES.map((category) => (
              <article
                key={category.id}
                className="flex flex-col justify-between gap-4 border border-hairline bg-paper p-6"
              >
                <div className="flex flex-col gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-terracotta">
                    {category.id}
                  </span>
                  <h3 className="font-serif text-2xl font-semibold text-ink">
                    {category.label}
                  </h3>
                  <p className="text-sm leading-relaxed text-ink-muted">
                    {category.description}
                  </p>
                </div>
                <p className="border-t border-hairline pt-3 font-mono text-xs leading-relaxed text-forest">
                  Standard: {category.cautionNote}
                </p>
              </article>
            ))}
          </div>
        </section>
      </Container>
    </div>
  );
}
