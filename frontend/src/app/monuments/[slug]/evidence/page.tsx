import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpen, Compass, ShieldAlert } from "lucide-react";
import { ArchitecturalAnnotator } from "@/components/architecture/ArchitecturalAnnotator";
import { BeforeAfterSlider } from "@/components/immersive/BeforeAfterSlider";
import { ClaimCiteButton } from "@/components/monuments/ClaimCiteButton";
import { DossierExport } from "@/components/monuments/DossierExport";
import { DossierMap } from "@/components/monuments/DossierMap";
import { JsonLd } from "@/components/seo/JsonLd";
import { CreditedPhoto } from "@/components/ui/CreditedPhoto";
import { breadcrumbJsonLd } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import { PageMasthead } from "@/components/ui/PageMasthead";
import {
  BASELINE_MONUMENTS,
  BEFORE_AFTER_COMPARISONS,
  CURATED_CLAIMS,
  CURATED_SOURCES,
} from "@/lib/heritage-data";
import { dossierToJson, dossierToMarkdown } from "@/lib/dossier-export";
import { MONUMENT_PHOTOS } from "@/lib/photos";
import { SITE_NAME, absoluteUrl } from "@/lib/site";

export const instant = false;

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
  if (!monument) return { title: "Evidence Not Found" };
  return {
    title: `${monument.name} — Evidence`,
    description: `Claims, sources, architecture, and research gaps for ${monument.name}, from the Goa heritage atlas evidence record.`,
    alternates: { canonical: `/monuments/${monument.slug}/evidence` },
    robots: { index: true, follow: true },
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

const STATUS_SWATCH: Record<string, { label: string; color: string }> = {
  verified: { label: "Verified", color: "#173a2b" },
  scholarly_interpretation: { label: "Scholarly interpretation", color: "#c39a54" },
  oral_tradition: { label: "Oral tradition", color: "#a8422a" },
  evidence_gap: { label: "Evidence gap", color: "#8a8272" },
  placeholder_pending: { label: "Citation pending", color: "#d6cbb7" },
};

export default async function MonumentEvidencePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const monument = BASELINE_MONUMENTS.find((m) => m.slug === slug);
  if (!monument) notFound();

  const transformationStudy = BEFORE_AFTER_COMPARISONS.find(
    (c) => c.monumentSlug === monument.slug
  );
  const photoCredit = MONUMENT_PHOTOS[monument.slug];
  const sourceCount = new Set(monument.claims.flatMap((c) => c.sourceCodes)).size;
  const relatedSites = monument.relatedMonuments
    .map((rel) => BASELINE_MONUMENTS.find((m) => m.slug === rel.relatedSlug))
    .filter((m): m is NonNullable<typeof m> => Boolean(m))
    .map((m) => ({
      slug: m.slug,
      name: m.name,
      plateNumber: m.plateNumber,
      category: m.category,
      latitude: m.latitude,
      longitude: m.longitude,
    }));
  const claimStatusCounts = monument.claims.reduce<Record<string, number>>((acc, claim) => {
    acc[claim.verificationStatus] = (acc[claim.verificationStatus] ?? 0) + 1;
    return acc;
  }, {});
  const claimRegistry = new Map<string, (typeof CURATED_CLAIMS)[number]>();
  for (const fullClaim of CURATED_CLAIMS) {
    if (!claimRegistry.has(fullClaim.claimIdentifier)) {
      claimRegistry.set(fullClaim.claimIdentifier, fullClaim);
    }
  }

  const crumbs = [
    { label: "Home", href: "/" },
    { label: "Monuments", href: "/monuments" },
    { label: monument.name, href: `/monuments/${monument.slug}` },
    { label: "Evidence" },
  ];

  return (
    <div>
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <PageMasthead
        crumbs={crumbs}
        index={monument.plateNumber.replace("PLATE ", "")}
        eyebrow={`Evidence record · ${monument.name}`}
        title="Evidence, architecture & claims"
        description="The full record behind the overview: annotated structure, every claim with its sources and relations, research gaps, connected sites, and downloads. Nothing here is required reading — it is here when you want the receipts."
        meta={[
          `${monument.claims.length} claims`,
          `${sourceCount} sources`,
          `${monument.events.length} dated events`,
          monument.architecturalStyle,
        ]}
      />

      <div className="bg-ivory py-14">
        <Container className="flex flex-col gap-14">
          <section aria-label="Full story" id="story" className="grid scroll-mt-28 gap-6 border-l-2 border-gold/60 pl-5 sm:pl-6 lg:grid-cols-12">
            <p className="eyebrow text-terracotta lg:col-span-3">The full account</p>
            <div className="flex flex-col gap-5 lg:col-span-9">
              <p className="text-base leading-relaxed text-ink-muted">{monument.historicalContext}</p>
              <div className="grid gap-5 md:grid-cols-2">
                <div className="border border-hairline bg-paper p-6">
                  <h2 className="font-serif text-xl font-semibold text-ink">Historical Transformations</h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">{monument.historicalTransformations}</p>
                </div>
                <div className="border border-hairline bg-paper p-6">
                  <h2 className="font-serif text-xl font-semibold text-ink">Conservation &amp; Legal Protection</h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">{monument.conservationStatus}</p>
                  <p className="mt-3 border-t border-hairline pt-3 font-mono text-xs text-forest">{monument.citationStatus}</p>
                </div>
              </div>
              {photoCredit ? (
                <div className="max-w-xl">
                  <CreditedPhoto credit={photoCredit} className="aspect-[16/10]" />
                </div>
              ) : null}
            </div>
          </section>

          {transformationStudy ? (
            <section className="flex flex-col gap-4">
              <h2 className="font-serif text-3xl font-semibold text-ink">Visual Transformation Comparison</h2>
              <BeforeAfterSlider comparison={transformationStudy} />
            </section>
          ) : null}

          <section id="architecture" className="flex scroll-mt-28 flex-col gap-5">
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

          <section id="evidence" className="flex scroll-mt-28 flex-col gap-5">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-terracotta" aria-hidden="true" />
              <h2 className="font-serif text-3xl font-semibold text-ink">Evidence &amp; Claim Provenance</h2>
            </div>
            <p aria-live="polite" className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted">
              {monument.claims.length} claims · {sourceCount} sources
              {Object.entries(claimStatusCounts)
                .map(([status, count]) => ` · ${count} ${status.replaceAll("_", " ")}`)
                .join("")}
            </p>
            <div className="flex flex-col gap-2 print:hidden">
              <div
                className="flex h-2.5 w-full overflow-hidden border border-hairline bg-ivory"
                role="img"
                aria-label={`Claim status distribution: ${Object.entries(claimStatusCounts).map(([status, count]) => `${count} ${STATUS_SWATCH[status]?.label ?? status}`).join(", ")}`}
              >
                {Object.entries(claimStatusCounts).map(([status, count]) => (
                  <span
                    key={status}
                    style={{
                      width: `${(count / monument.claims.length) * 100}%`,
                      backgroundColor: STATUS_SWATCH[status]?.color ?? "#8a8272",
                    }}
                  />
                ))}
              </div>
              <ul className="flex flex-wrap gap-x-4 gap-y-1">
                {Object.entries(claimStatusCounts).map(([status, count]) => (
                  <li key={status} className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-muted">
                    <span aria-hidden="true" className="inline-block h-2 w-2" style={{ backgroundColor: STATUS_SWATCH[status]?.color ?? "#8a8272" }} />
                    {STATUS_SWATCH[status]?.label ?? status} · {count}
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid gap-6">
              {monument.claims.map((claim) => {
                const linkedSources = CURATED_SOURCES.filter((s) => claim.sourceCodes.includes(s.sourceCode));
                const registryClaim = claimRegistry.get(claim.claimIdentifier);
                return (
                  <article
                    key={claim.claimIdentifier}
                    id={claim.claimIdentifier}
                    className="flex scroll-mt-32 flex-col gap-4 border border-hairline bg-paper p-6 sm:p-7"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-3">
                      <span className="font-mono text-xs uppercase tracking-[0.14em] text-terracotta">
                        <Link href={`/sources?claim=${claim.claimIdentifier}`} className="underline-offset-2 hover:underline" title={`Inspect ${claim.claimIdentifier} in the evidence registry`}>
                          {claim.claimIdentifier}
                        </Link>{" "}
                        <a href={`#evidence`} aria-label={`Permalink to ${claim.claimIdentifier}`} className="text-ink-muted/60 no-underline hover:text-terracotta">#</a>{" "}
                        • {claim.evidenceCategory}
                      </span>
                      <span className="flex flex-wrap items-center gap-2">
                        {registryClaim ? (
                          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-muted">
                            Reviewed {registryClaim.lastReviewedDate}
                          </span>
                        ) : null}
                        <EvidenceBadge status={claim.verificationStatus} />
                        <ClaimCiteButton
                          citation={`${claim.claimIdentifier} (${claim.evidenceCategory}; ${STATUS_SWATCH[claim.verificationStatus]?.label ?? claim.verificationStatus}). ${claim.claimText} — ${monument.name}, ${SITE_NAME}, ${monument.plateNumber}. ${absoluteUrl(`/monuments/${monument.slug}/evidence#${claim.claimIdentifier}`)}`}
                        />
                      </span>
                    </div>
                    <p className="font-serif text-xl leading-snug text-ink">{claim.claimText}</p>
                    <p className="font-mono text-xs text-forest">{claim.epistemicNote}</p>

                    {linkedSources.length > 0 ? (
                      <div className="border-t border-hairline pt-4">
                        <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                          Linked Institutional &amp; Scholarly References
                        </p>
                        <ul className="grid gap-2 sm:grid-cols-2">
                          {linkedSources.map((src) => {
                            const link = registryClaim?.sourceLinks.find((candidate) => candidate.sourceCode === src.sourceCode);
                            return (
                              <li key={src.sourceCode} className="border border-hairline bg-ivory p-3 text-xs">
                                <Link href={`/sources#src-${src.sourceCode}`} className="group/src block">
                                  <span className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="font-mono text-[11px] text-terracotta group-hover/src:underline">{src.sourceCode}</span>
                                    {link ? (
                                      <span
                                        className={`border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] ${
                                          link.relation === "conflicts"
                                            ? "border-terracotta/50 bg-terracotta/10 text-terracotta"
                                            : link.relation === "supports"
                                              ? "border-forest/30 bg-forest/[0.07] text-forest"
                                              : "border-gold/50 bg-gold/[0.12] text-ink"
                                        }`}
                                      >
                                        {link.relation}
                                        {link.pageReference ? ` · ${link.pageReference}` : ""}
                                      </span>
                                    ) : null}
                                  </span>
                                  <span className="mt-1 block font-semibold text-ink">{src.title}</span>
                                  <span className="block text-ink-muted">
                                    {src.authorOrInstitution} ({src.publicationDate})
                                  </span>
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </section>

          <section id="gaps" className="grid scroll-mt-28 gap-6 lg:grid-cols-12">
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
                <p className="mt-3 text-sm text-ink-muted">Additional regional and thematic links will populate as historical relationships expand.</p>
              ) : (
                <div className="mt-3 flex flex-col gap-3">
                  {monument.relatedMonuments.map((rel) => {
                    const other = BASELINE_MONUMENTS.find((m) => m.slug === rel.relatedSlug);
                    const ownSources = new Set(monument.claims.flatMap((c) => c.sourceCodes));
                    const sharedSources = other
                      ? [...new Set(other.claims.flatMap((c) => c.sourceCodes))].filter((code) => ownSources.has(code))
                      : [];
                    return (
                      <div key={rel.relatedSlug} className="group flex items-center justify-between gap-4 border border-hairline bg-ivory p-3.5 transition-colors hover:border-forest">
                        <div>
                          <span className="font-mono text-[10px] uppercase tracking-wider text-terracotta">{rel.relationshipType}</span>
                          <p className="font-serif text-lg font-semibold text-ink">
                            <Link href={`/monuments/${rel.relatedSlug}`} className="hover:text-terracotta hover:underline">{rel.relatedName}</Link>
                          </p>
                          <p className="text-xs text-ink-muted">{rel.description}</p>
                          {sharedSources.length > 0 ? (
                            <p className="mt-1 font-mono text-[10px] text-forest">Shared sources: {sharedSources.join(", ")}</p>
                          ) : null}
                          <Link href={`/monuments?compare=${monument.slug},${rel.relatedSlug}`} className="mt-2 inline-block font-mono text-[10px] uppercase tracking-[0.1em] text-terracotta hover:underline">
                            Compare side-by-side →
                          </Link>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-forest transition-transform group-hover:translate-x-1" aria-hidden="true" />
                      </div>
                    );
                  })}
                </div>
              )}
              <DossierMap monument={monument} related={relatedSites} />
            </div>
          </section>

          <div id="export" className="scroll-mt-28">
            <DossierExport
              files={[
                {
                  label: "Markdown",
                  description: "A readable, citation-friendly document.",
                  filename: `${monument.slug}.md`,
                  contents: dossierToMarkdown(monument),
                  mime: "text/markdown",
                },
                {
                  label: "JSON",
                  description: "Structured fields plus the resolved source records.",
                  filename: `${monument.slug}.json`,
                  contents: dossierToJson(monument),
                  mime: "application/json",
                },
              ]}
            />
          </div>

          <nav aria-label="Back to overview" className="border-t border-hairline pt-6">
            <Link href={`/monuments/${monument.slug}`} className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-forest hover:text-terracotta">
              <ArrowRight className="h-4 w-4 rotate-180" aria-hidden="true" />
              Back to the {monument.name} overview
            </Link>
          </nav>
        </Container>
      </div>
    </div>
  );
}
