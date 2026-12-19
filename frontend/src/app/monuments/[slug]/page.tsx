import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, Compass, MapPin, Navigation, ShieldAlert, Sparkles } from "lucide-react";
import { ArchitecturalAnnotator } from "@/components/architecture/ArchitecturalAnnotator";
import { BeforeAfterSlider } from "@/components/immersive/BeforeAfterSlider";
import { BookmarkButton } from "@/components/monuments/BookmarkButton";
import { ClaimCiteButton } from "@/components/monuments/ClaimCiteButton";
import { DossierActions } from "@/components/monuments/DossierActions";
import { DossierExport } from "@/components/monuments/DossierExport";
import { DossierMap } from "@/components/monuments/DossierMap";
import { DossierTimeline } from "@/components/monuments/DossierTimeline";
import { DossierShortcuts } from "@/components/monuments/DossierShortcuts";
import { DossierStickyBar } from "@/components/monuments/DossierStickyBar";
import { DossierToc } from "@/components/monuments/DossierToc";
import { ReaderPrefsControls } from "@/components/ui/ReaderPrefs";
import { ListenDossier } from "@/components/monuments/ListenDossier";
import { RecordVisit } from "@/components/monuments/RecordVisit";
import { ResearchNotes } from "@/components/monuments/ResearchNotes";
import { JsonLd } from "@/components/seo/JsonLd";
import { ArchivalFrame } from "@/components/ui/ArchivalFrame";
import { Breadcrumbs, breadcrumbJsonLd } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import {
  BASELINE_MONUMENTS,
  BEFORE_AFTER_COMPARISONS,
  CURATED_CLAIMS,
  CURATED_SOURCES,
  HISTORICAL_ERAS,
} from "@/lib/heritage-data";
import { dossierToJson, dossierToMarkdown } from "@/lib/dossier-export";
import { SITE_NAME, absoluteUrl } from "@/lib/site";

// Dossiers render from server params; blocking navigation here is expected.
// This opts the segment out of instant-navigation validation (dev overlay only).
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
  if (!monument) {
    return { title: "Monument Not Found" };
  }
  return {
    title: monument.name,
    description: monument.summary,
    alternates: {
      canonical: `/monuments/${monument.slug}`,
    },
    openGraph: {
      title: `${monument.name} — Monument Dossier`,
      description: monument.summary,
      type: "article",
      url: `/monuments/${monument.slug}`,
      images: [
        {
          url: `/monuments/${monument.slug}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: `${monument.name} — monument dossier from the Goa heritage atlas.`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${monument.name} — Monument Dossier`,
      description: monument.summary,
      images: [`/monuments/${monument.slug}/opengraph-image`],
    },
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

/** Swatches matching EvidenceBadge, for the claim-status distribution bar. */
const STATUS_SWATCH: Record<string, { label: string; color: string }> = {
  verified: { label: "Verified", color: "#173a2b" },
  scholarly_interpretation: { label: "Scholarly interpretation", color: "#c39a54" },
  oral_tradition: { label: "Oral tradition", color: "#a8422a" },
  evidence_gap: { label: "Evidence gap", color: "#8a8272" },
  placeholder_pending: { label: "Citation pending", color: "#d6cbb7" },
};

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

  const index = BASELINE_MONUMENTS.findIndex((m) => m.slug === monument.slug);
  const previous = index > 0 ? BASELINE_MONUMENTS[index - 1] : null;
  const next =
    index >= 0 && index < BASELINE_MONUMENTS.length - 1
      ? BASELINE_MONUMENTS[index + 1]
      : null;

  const crumbs = [
    { label: "Home", href: "/" },
    { label: "Monuments", href: "/monuments" },
    { label: monument.name },
  ];

  // Join dossier claims to the claims registry for review dates and the
  // exact relation (supports / contextualizes / conflicts) to each source.
  const claimRegistry = new Map<string, (typeof CURATED_CLAIMS)[number]>();
  for (const fullClaim of CURATED_CLAIMS) {
    if (!claimRegistry.has(fullClaim.claimIdentifier)) {
      claimRegistry.set(fullClaim.claimIdentifier, fullClaim);
    }
  }
  const sourceCount = new Set(
    monument.claims.flatMap((claim) => claim.sourceCodes)
  ).size;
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
  const claimStatusCounts = monument.claims.reduce<Record<string, number>>(
    (acc, claim) => {
      acc[claim.verificationStatus] = (acc[claim.verificationStatus] ?? 0) + 1;
      return acc;
    },
    {}
  );
  const tocItems = [
    { id: "overview", label: "Overview" },
    { id: "significance", label: "Significance" },
    { id: "timeline", label: "Timeline" },
    { id: "architecture", label: "Architecture" },
    { id: "evidence", label: "Evidence" },
    { id: "gaps", label: "Gaps & links" },
    { id: "notes", label: "Your notes" },
    { id: "export", label: "Export" },
  ];

  const dossierJsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristAttraction",
    name: monument.name,
    alternateName: `${monument.name} (${monument.plateNumber})`,
    description: monument.summary,
    url: absoluteUrl(`/monuments/${monument.slug}`),
    image: absoluteUrl("/opengraph-image"),
    identifier: monument.plateNumber,
    isAccessibleForFree: true,
    touristType: ["Heritage traveller", "Researcher", "Student"],
    address: {
      "@type": "PostalAddress",
      addressLocality: monument.region,
      addressRegion: `${monument.taluka} Taluka, Goa`,
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: monument.latitude,
      longitude: monument.longitude,
    },
    isPartOf: {
      "@type": "WebSite",
      name: SITE_NAME,
      url: absoluteUrl("/"),
    },
    subjectOf: {
      "@type": "CreativeWork",
      name: `${monument.name} — Monument Dossier`,
      url: absoluteUrl(`/monuments/${monument.slug}`),
      about: monument.architecturalStyle,
    },
  };

  return (
    <div>
      <RecordVisit slug={monument.slug} />
      <DossierShortcuts previousSlug={previous?.slug ?? null} nextSlug={next?.slug ?? null} />
      <DossierStickyBar
        slug={monument.slug}
        name={monument.name}
        plateNumber={monument.plateNumber}
        listenTitle={`${monument.name}. ${monument.plateNumber}, ${monument.category}, ${monument.taluka} Taluka.`}
        listenParagraphs={[
          monument.summary,
          `Historical context. ${monument.historicalContext}`,
          `Cultural significance. ${monument.culturalSignificance}`,
          `Conservation. ${monument.conservationStatus}`,
        ]}
      />
      <JsonLd data={dossierJsonLd} />
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <section className="relative overflow-hidden border-b border-forest-deep bg-forest text-shell">
        <div className="absolute inset-0 opacity-[0.05] azulejo" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-gold/10 blur-3xl"
          aria-hidden="true"
        />

        <Container className="relative py-8 sm:py-10">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-paper/15 pb-4">
            <Breadcrumbs items={crumbs} tone="dark" />
            <div className="flex flex-wrap items-center gap-2.5">
              <DossierActions
                name={monument.name}
                slug={monument.slug}
                plateNumber={monument.plateNumber}
              />
              <Link
                href={`/assistant?monument=${monument.slug}`}
                className="inline-flex items-center gap-1.5 border border-gold/40 px-3 py-1.5 min-h-11 font-mono text-[10px] uppercase tracking-[0.12em] text-gold transition-colors hover:bg-gold hover:text-forest-void"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Ask the assistant
              </Link>
              <Link
                href={`/explore?site=${monument.slug}`}
                className="inline-flex items-center gap-1.5 border border-paper/25 px-3 py-1.5 min-h-11 font-mono text-[10px] uppercase tracking-[0.12em] text-shell/75 transition-colors hover:border-gold hover:text-gold"
              >
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                View on map
              </Link>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${monument.latitude},${monument.longitude}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 border border-paper/25 px-3 py-1.5 min-h-11 font-mono text-[10px] uppercase tracking-[0.12em] text-shell/75 transition-colors hover:border-gold hover:text-gold"
              >
                <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                Directions
              </a>
              <BookmarkButton slug={monument.slug} name={monument.name} tone="dark" />
              <ListenDossier
                title={`${monument.name}. ${monument.plateNumber}, ${monument.category}, ${monument.taluka} Taluka.`}
                paragraphs={[
                  monument.summary,
                  `Historical context. ${monument.historicalContext}`,
                  `Cultural significance. ${monument.culturalSignificance}`,
                  `Conservation. ${monument.conservationStatus}`,
                ]}
              />
            </div>
          </div>

          <div className="grid items-end gap-10 pt-9 lg:grid-cols-12">
            <div className="flex flex-col gap-5 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold">
                  {monument.plateNumber} · {monument.category} · {monument.taluka} Taluka
                </span>
                <span className="inline-flex bg-paper p-0.5">
                  <EvidenceBadge status={monument.verificationStatus} />
                </span>
              </div>

              <h1 className="balance font-serif text-[clamp(2.6rem,5.2vw,4.5rem)] font-medium leading-[0.96] tracking-tight text-paper">
                {monument.name}
              </h1>

              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-brass">
                {monument.region} · {monument.periodLabel}
              </p>

              <p className="max-w-2xl text-[15px] leading-relaxed text-shell/80">
                {monument.summary}
              </p>

              <div className="flex flex-wrap gap-2">
                {monument.primaryMaterials.map((mat) => (
                  <span
                    key={mat}
                    className="border border-paper/20 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.08em] text-shell/60"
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
                dark
              />
            </div>
          </div>
        </Container>
      </section>

      <div className="bg-ivory py-14">
        <Container className="flex flex-col gap-14">
          {/* Contents — small screens get a horizontal jump bar. */}
          <nav aria-label="On this page" className="lg:hidden">
            <ul className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
              {tocItems.map((item) => (
                <li key={item.id} className="shrink-0">
                  <a
                    href={`#${item.id}`}
                    className="inline-block border border-hairline bg-paper px-3 py-1.5 min-h-11 font-mono text-[10px] uppercase tracking-[0.12em] text-forest"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="grid items-start gap-10 lg:grid-cols-12">
            <div className="flex min-w-0 flex-col gap-14 lg:col-span-9">
          {/* Historical context */}
          <section
            id="overview"
            className="grid scroll-mt-28 gap-6 border-l-2 border-gold/60 pl-5 sm:pl-6 lg:grid-cols-12"
          >
            <p className="eyebrow text-terracotta lg:col-span-3">Historical context</p>
            <p className="text-base leading-relaxed text-ink-muted lg:col-span-9">
              {monument.historicalContext}
            </p>
          </section>

          <section id="significance" className="grid scroll-mt-28 gap-6 md:grid-cols-2">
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
        <section id="timeline" className="flex scroll-mt-28 flex-col gap-5">
          <h2 className="font-serif text-3xl font-semibold text-ink">
            Historical Timeline
          </h2>
          <DossierTimeline
            events={monument.events}
            eraTitles={Object.fromEntries(HISTORICAL_ERAS.map((era) => [era.slug, era.title]))}
          />
        </section>

        {/* Interactive Architectural Exploration */}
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

        {/* Claim Provenance & Sources */}
        <section id="evidence" className="flex scroll-mt-28 flex-col gap-5">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-terracotta" aria-hidden="true" />
            <h2 className="font-serif text-3xl font-semibold text-ink">
              Evidence &amp; Claim Provenance
            </h2>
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
              aria-label={`Claim status distribution: ${Object.entries(claimStatusCounts)
                .map(([status, count]) => `${count} ${STATUS_SWATCH[status]?.label ?? status}`)
                .join(", ")}`}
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
                <li
                  key={status}
                  className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-muted"
                >
                  <span
                    aria-hidden="true"
                    className="inline-block h-2 w-2"
                    style={{ backgroundColor: STATUS_SWATCH[status]?.color ?? "#8a8272" }}
                  />
                  {STATUS_SWATCH[status]?.label ?? status} · {count}
                </li>
              ))}
            </ul>
          </div>
          <div className="grid gap-6">
            {monument.claims.map((claim) => {
              const linkedSources = CURATED_SOURCES.filter((s) =>
                claim.sourceCodes.includes(s.sourceCode)
              );
              const registryClaim = claimRegistry.get(claim.claimIdentifier);
              return (
                <article
                  key={claim.claimIdentifier}
                  className="flex flex-col gap-4 border border-hairline bg-paper p-6 sm:p-7"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-3">
                    <span className="font-mono text-xs uppercase tracking-[0.14em] text-terracotta">
                      <Link
                        href={`/sources?claim=${claim.claimIdentifier}`}
                        className="underline-offset-2 hover:underline"
                        title={`Inspect ${claim.claimIdentifier} in the evidence registry`}
                      >
                        {claim.claimIdentifier}
                      </Link>{" "}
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
                        citation={`${claim.claimIdentifier} (${claim.evidenceCategory}; ${STATUS_SWATCH[claim.verificationStatus]?.label ?? claim.verificationStatus}). ${claim.claimText} — ${monument.name}, ${SITE_NAME}, ${monument.plateNumber}. ${absoluteUrl(`/monuments/${monument.slug}#evidence`)}`}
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
                          const link = registryClaim?.sourceLinks.find(
                            (candidate) => candidate.sourceCode === src.sourceCode
                          );
                          return (
                            <li
                              key={src.sourceCode}
                              className="border border-hairline bg-ivory p-3 text-xs"
                            >
                              <Link
                                href={`/sources#src-${src.sourceCode}`}
                                className="group/src block"
                              >
                                <span className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="font-mono text-[11px] text-terracotta group-hover/src:underline">
                                    {src.sourceCode}
                                  </span>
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
                                      {link.pageReference
                                        ? ` · ${link.pageReference}`
                                        : ""}
                                    </span>
                                  ) : null}
                                </span>
                                <span className="mt-1 block font-semibold text-ink">
                                  {src.title}
                                </span>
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

        {/* Known Research Gaps & Related Monuments */}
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
              <p className="mt-3 text-sm text-ink-muted">
                Additional regional and thematic links will populate as Phase 4 historical
                relationships expand.
              </p>
            ) : (
              <div className="mt-3 flex flex-col gap-3">
                {monument.relatedMonuments.map((rel) => {
                  const other = BASELINE_MONUMENTS.find((m) => m.slug === rel.relatedSlug);
                  const ownSources = new Set(monument.claims.flatMap((c) => c.sourceCodes));
                  const sharedSources = other
                    ? [...new Set(other.claims.flatMap((c) => c.sourceCodes))].filter((code) =>
                        ownSources.has(code)
                      )
                    : [];
                  return (
                    <div
                      key={rel.relatedSlug}
                      className="group flex items-center justify-between gap-4 border border-hairline bg-ivory p-3.5 transition-colors hover:border-forest"
                    >
                      <div>
                        <span className="font-mono text-[10px] uppercase tracking-wider text-terracotta">
                          {rel.relationshipType}
                        </span>
                        <p className="font-serif text-lg font-semibold text-ink">
                          <Link href={`/monuments/${rel.relatedSlug}`} className="hover:text-terracotta hover:underline">
                            {rel.relatedName}
                          </Link>
                        </p>
                        <p className="text-xs text-ink-muted">{rel.description}</p>
                        {sharedSources.length > 0 ? (
                          <p className="mt-1 font-mono text-[10px] text-forest">
                            Shared sources: {sharedSources.join(", ")}
                          </p>
                        ) : null}
                        <Link
                          href={`/monuments?compare=${monument.slug},${rel.relatedSlug}`}
                          className="mt-2 inline-block font-mono text-[10px] uppercase tracking-[0.1em] text-terracotta hover:underline"
                        >
                          Compare side-by-side →
                        </Link>
                      </div>
                      <ArrowRight
                        className="h-4 w-4 shrink-0 text-forest transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </div>
                  );
                })}
              </div>
            )}
            <DossierMap monument={monument} related={relatedSites} />
          </div>
        </section>

        {/* Private research notes (this device only) */}
        <div id="notes" className="scroll-mt-28">
          <ResearchNotes slug={monument.slug} name={monument.name} />
        </div>
            </div>

            {/* Reader rail */}
            <aside className="sticky top-28 hidden lg:col-span-3 lg:block">
              <div className="flex flex-col gap-8">
                <DossierToc items={tocItems} />
                <div className="border border-hairline bg-paper p-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-terracotta">
                    Dossier facts
                  </p>
                  <dl className="mt-3 flex flex-col gap-2.5 text-xs">
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="font-mono uppercase tracking-wider text-ink-muted">Plate</dt>
                      <dd className="font-semibold text-ink">{monument.plateNumber}</dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="font-mono uppercase tracking-wider text-ink-muted">Taluka</dt>
                      <dd className="font-semibold text-ink">{monument.taluka}</dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="font-mono uppercase tracking-wider text-ink-muted">Claims</dt>
                      <dd className="font-semibold text-ink">{monument.claims.length}</dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="font-mono uppercase tracking-wider text-ink-muted">Sources</dt>
                      <dd className="font-semibold text-ink">{sourceCount}</dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="font-mono uppercase tracking-wider text-ink-muted">Events</dt>
                      <dd className="font-semibold text-ink">{monument.events.length}</dd>
                    </div>
                    <div className="border-t border-hairline pt-2.5">
                      <dt className="font-mono uppercase tracking-wider text-ink-muted">Evidence</dt>
                      <dd className="mt-1.5">
                        <EvidenceBadge status={monument.verificationStatus} />
                      </dd>
                    </div>
                  </dl>
                  <ReaderPrefsControls />
                </div>
              </div>
            </aside>
          </div>

        {/* Research export */}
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

        {/* Plate navigation */}
        <nav
          aria-label="Dossier navigation"
          className="grid gap-4 border-t border-hairline pt-8 sm:grid-cols-2"
        >
          {previous ? (
            <Link
              href={`/monuments/${previous.slug}`}
              className="group flex items-center gap-3 border border-hairline bg-paper p-5 transition-colors hover:border-forest"
            >
              <ArrowLeft
                className="h-4 w-4 shrink-0 text-terracotta transition-transform group-hover:-translate-x-1"
                aria-hidden="true"
              />
              <span className="flex flex-col">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                  Previous dossier · {previous.plateNumber}
                </span>
                <span className="font-serif text-xl font-semibold text-ink group-hover:text-terracotta">
                  {previous.name}
                </span>
              </span>
            </Link>
          ) : (
            <span aria-hidden="true" />
          )}
          {next ? (
            <Link
              href={`/monuments/${next.slug}`}
              className="group flex items-center justify-end gap-3 border border-hairline bg-paper p-5 text-right transition-colors hover:border-forest"
            >
              <span className="flex flex-col">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                  Next dossier · {next.plateNumber}
                </span>
                <span className="font-serif text-xl font-semibold text-ink group-hover:text-terracotta">
                  {next.name}
                </span>
              </span>
              <ArrowRight
                className="h-4 w-4 shrink-0 text-terracotta transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          ) : (
            <span aria-hidden="true" />
          )}
        </nav>
        </Container>
      </div>
    </div>
  );
}
