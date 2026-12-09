import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, Compass, MapPin, ShieldAlert, Sparkles } from "lucide-react";
import { ArchitecturalAnnotator } from "@/components/architecture/ArchitecturalAnnotator";
import { BeforeAfterSlider } from "@/components/immersive/BeforeAfterSlider";
import { ArchivalFrame } from "@/components/ui/ArchivalFrame";
import { Container } from "@/components/ui/Container";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import {
  BASELINE_MONUMENTS,
  BEFORE_AFTER_COMPARISONS,
  CURATED_SOURCES,
} from "@/lib/heritage-data";

export function generateStaticParams() {
  return BASELINE_MONUMENTS.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const monument = BASELINE_MONUMENTS.find((m) => m.slug === slug);
  if (!monument) {
    return { title: "Monument Not Found" };
  }
  return {
    title: monument.name,
    description: monument.summary,
  };
}

function getFrameVariant(category: string): "temple" | "basilica" | "fort" | "excavation" {
  switch (category) {
    case "Temple":
      return "temple";
    case "Fort":
      return "fort";
    case "Archaeological Site":
      return "excavation";
    default:
      return "basilica";
  }
}

export default async function MonumentDossierPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const monument = BASELINE_MONUMENTS.find((m) => m.slug === slug);
  if (!monument) {
    notFound();
  }
  const transformationStudy = BEFORE_AFTER_COMPARISONS.find(
    (c) => c.monumentSlug === monument.slug
  );

  return (
    <div className="bg-ivory py-12 sm:py-16">
      <Container className="flex flex-col gap-12">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-6">
          <Link
            href="/monuments"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-forest hover:text-terracotta"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Monuments Directory
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`/assistant?monument=${monument.slug}`}
              className="inline-flex items-center gap-1.5 border border-terracotta/40 bg-paper px-3 py-1.5 font-mono text-xs uppercase tracking-[0.12em] text-terracotta transition-colors hover:border-terracotta hover:bg-terracotta hover:text-paper"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Ask Heritage Assistant
            </Link>
            <Link
              href={`/explore?site=${monument.slug}`}
              className="inline-flex items-center gap-1.5 border border-forest/30 bg-paper px-3 py-1.5 font-mono text-xs uppercase tracking-[0.12em] text-forest transition-colors hover:border-forest hover:bg-forest hover:text-paper"
            >
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              View on Heritage Map
            </Link>
            <EvidenceBadge status={monument.verificationStatus} />
          </div>
        </div>

        {/* Hero / Introduction */}
        <section className="grid items-start gap-10 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-7">
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta">
              {monument.plateNumber} • {monument.category} • {monument.taluka} Taluka
            </span>
            <h1 className="font-serif text-4xl font-semibold leading-tight text-ink sm:text-5xl">
              {monument.name}
            </h1>
            <p className="font-mono text-xs text-forest">
              {monument.region} • {monument.periodLabel}
            </p>
            <p className="text-lg leading-relaxed text-ink">{monument.summary}</p>
            <p className="text-base leading-relaxed text-ink-muted">
              {monument.historicalContext}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {monument.primaryMaterials.map((mat) => (
                <span
                  key={mat}
                  className="border border-hairline bg-paper px-3 py-1 font-mono text-xs text-ink-muted"
                >
                  {mat}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <ArchivalFrame
              plateNumber={monument.plateNumber}
              title={monument.name}
              caption={monument.archivalVisualLabel}
              coordinates={monument.coordinatesLabel}
              variant={getFrameVariant(monument.category)}
            />
          </div>
        </section>

        {/* Cultural, Religious & Social Context, Historical Transformations, Conservation */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="border border-hairline bg-paper p-7">
            <h2 className="font-serif text-2xl font-semibold text-ink">
              Cultural Significance
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              {monument.culturalSignificance}
            </p>
          </div>

          <div className="border border-hairline bg-paper p-7">
            <h2 className="font-serif text-2xl font-semibold text-ink">
              Religious &amp; Social Context
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              {monument.religiousSocialContext}
            </p>
          </div>

          <div className="border border-hairline bg-paper p-7">
            <h2 className="font-serif text-2xl font-semibold text-ink">
              Historical Transformations
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              {monument.historicalTransformations}
            </p>
          </div>

          <div className="border border-hairline bg-paper p-7">
            <h2 className="font-serif text-2xl font-semibold text-ink">
              Conservation &amp; Legal Protection
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              {monument.conservationStatus}
            </p>
            <p className="mt-3 border-t border-hairline pt-3 font-mono text-xs text-forest">
              {monument.citationStatus}
            </p>
          </div>
        </section>

        {/* Optional Before-and-After Transformation Comparison */}
        {transformationStudy ? (
          <section className="flex flex-col gap-4">
            <h2 className="font-serif text-3xl font-semibold text-ink">
              Visual Transformation Comparison
            </h2>
            <BeforeAfterSlider comparison={transformationStudy} />
          </section>
        ) : null}

        {/* Chronological Timeline */}
        <section className="flex flex-col gap-5">
          <h2 className="font-serif text-3xl font-semibold text-ink">
            Historical Timeline
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {monument.events.map((ev) => (
              <div
                key={`${ev.yearLabel}-${ev.title}`}
                className="flex flex-col gap-2 border border-hairline bg-paper p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs uppercase tracking-[0.14em] text-terracotta">
                    {ev.yearLabel}
                  </span>
                  <span className="border border-hairline bg-ivory px-2 py-0.5 font-mono text-[10px] uppercase text-ink-muted">
                    {ev.precision}
                  </span>
                </div>
                <h3 className="font-serif text-xl font-semibold text-ink">{ev.title}</h3>
                <p className="text-sm leading-relaxed text-ink-muted">{ev.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Interactive Architectural Exploration */}
        <section className="flex flex-col gap-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-serif text-3xl font-semibold text-ink">
              Architectural Characteristics &amp; Structural Annotations
            </h2>
            <span className="font-mono text-xs text-forest">{monument.architecturalStyle}</span>
          </div>
          <ArchitecturalAnnotator
            title={monument.name}
            plateNumber={monument.plateNumber}
            variant={getFrameVariant(monument.category)}
            elements={monument.architecturalElements}
          />
        </section>

        {/* Claim Provenance & Sources */}
        <section className="flex flex-col gap-5">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-terracotta" aria-hidden="true" />
            <h2 className="font-serif text-3xl font-semibold text-ink">
              Evidence &amp; Claim Provenance
            </h2>
          </div>
          <div className="grid gap-6">
            {monument.claims.map((claim) => {
              const linkedSources = CURATED_SOURCES.filter((s) =>
                claim.sourceCodes.includes(s.sourceCode)
              );
              return (
                <article
                  key={claim.claimIdentifier}
                  className="flex flex-col gap-4 border border-hairline bg-paper p-6 sm:p-7"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-3">
                    <span className="font-mono text-xs uppercase tracking-[0.14em] text-terracotta">
                      {claim.claimIdentifier} • {claim.evidenceCategory}
                    </span>
                    <EvidenceBadge status={claim.verificationStatus} />
                  </div>
                  <p className="font-serif text-xl leading-snug text-ink">{claim.claimText}</p>
                  <p className="font-mono text-xs text-forest">{claim.epistemicNote}</p>

                  {linkedSources.length > 0 ? (
                    <div className="border-t border-hairline pt-4">
                      <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                        Linked Institutional &amp; Scholarly References
                      </p>
                      <ul className="grid gap-2 sm:grid-cols-2">
                        {linkedSources.map((src) => (
                          <li
                            key={src.sourceCode}
                            className="border border-hairline bg-ivory p-3 text-xs"
                          >
                            <span className="font-mono text-[11px] text-terracotta">
                              {src.sourceCode}
                            </span>
                            <p className="mt-1 font-semibold text-ink">{src.title}</p>
                            <p className="text-ink-muted">
                              {src.authorOrInstitution} ({src.publicationDate})
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        </section>

        {/* Known Research Gaps & Related Monuments */}
        <section className="grid gap-6 lg:grid-cols-12">
          <div className="border border-hairline bg-linen/70 p-6 lg:col-span-6">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-terracotta">
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              Known Evidence &amp; Research Gaps
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink">{monument.knownResearchGaps}</p>
          </div>

          <div className="border border-hairline bg-paper p-6 lg:col-span-6">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-forest">
              <Compass className="h-4 w-4" aria-hidden="true" />
              Connected Heritage Sites
            </div>
            {monument.relatedMonuments.length === 0 ? (
              <p className="mt-3 text-sm text-ink-muted">
                Additional regional and thematic links will populate as Phase 4 historical
                relationships expand.
              </p>
            ) : (
              <div className="mt-3 flex flex-col gap-3">
                {monument.relatedMonuments.map((rel) => (
                  <Link
                    key={rel.relatedSlug}
                    href={`/monuments/${rel.relatedSlug}`}
                    className="group flex items-center justify-between gap-4 border border-hairline bg-ivory p-3.5 transition-colors hover:border-forest"
                  >
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-terracotta">
                        {rel.relationshipType}
                      </span>
                      <p className="font-serif text-lg font-semibold text-ink">
                        {rel.relatedName}
                      </p>
                      <p className="text-xs text-ink-muted">{rel.description}</p>
                    </div>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-forest transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      </Container>
    </div>
  );
}
