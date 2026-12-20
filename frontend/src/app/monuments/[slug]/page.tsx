import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, Compass, MapPin, Sparkles } from "lucide-react";
import { BookmarkButton } from "@/components/monuments/BookmarkButton";
import { DossierActionsMenu } from "@/components/monuments/DossierActionsMenu";
import { DossierTimeline } from "@/components/monuments/DossierTimeline";
import { DossierShortcuts } from "@/components/monuments/DossierShortcuts";
import { DossierStickyBar } from "@/components/monuments/DossierStickyBar";
import { DossierToc } from "@/components/monuments/DossierToc";
import { ReaderPrefsControls } from "@/components/ui/ReaderPrefs";
import { ListenDossier } from "@/components/monuments/ListenDossier";
import { RecordVisit } from "@/components/monuments/RecordVisit";
import { ReadingProgressTracker } from "@/components/monuments/ReadingProgressTracker";
import { ResearchNotes } from "@/components/monuments/ResearchNotes";
import { VisitedButton } from "@/components/monuments/VisitedButton";
import { JsonLd } from "@/components/seo/JsonLd";
import { CreditedPhoto } from "@/components/ui/CreditedPhoto";
import { MONUMENT_PHOTOS, photoUrl } from "@/lib/photos";
import { ArchivalFrame } from "@/components/ui/ArchivalFrame";
import { Breadcrumbs, breadcrumbJsonLd } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import {
  BASELINE_MONUMENTS,
  CURATED_CLAIMS,
  HISTORICAL_ERAS,
} from "@/lib/heritage-data";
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
  const claimStatusCounts = monument.claims.reduce<Record<string, number>>(
    (acc, claim) => {
      acc[claim.verificationStatus] = (acc[claim.verificationStatus] ?? 0) + 1;
      return acc;
    },
    {}
  );
  const photoCredit = MONUMENT_PHOTOS[monument.slug];
  const evidenceUrl = `/monuments/${monument.slug}/evidence`;
  const tocItems = [
    { id: "overview", label: "Overview" },
    { id: "story", label: "The story" },
    { id: "timeline", label: "Timeline" },
    { id: "evidence", label: "Evidence" },
    { id: "notes", label: "Your notes" },
  ];

  const dossierJsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristAttraction",
    name: monument.name,
    alternateName: `${monument.name} (${monument.plateNumber})`,
    description: monument.summary,
    url: absoluteUrl(`/monuments/${monument.slug}`),
    image: photoCredit ? photoUrl(photoCredit, 1200) : absoluteUrl("/opengraph-image"),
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
      <ReadingProgressTracker
        slug={monument.slug}
        sectionIds={tocItems.map((item) => item.id)}
      />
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
      <section id="dossier-hero" className="relative overflow-hidden border-b border-forest-deep bg-forest text-shell">
        <div className="absolute inset-0 opacity-[0.05] azulejo" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-gold/10 blur-3xl"
          aria-hidden="true"
        />

        <Container className="relative py-8 sm:py-10">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-paper/15 pb-4">
            <Breadcrumbs items={crumbs} tone="dark" />
            <div className="flex flex-wrap items-center gap-2.5">
              <BookmarkButton slug={monument.slug} name={monument.name} tone="dark" />
              <VisitedButton slug={monument.slug} name={monument.name} />
              <ListenDossier
                title={`${monument.name}. ${monument.plateNumber}, ${monument.category}, ${monument.taluka} Taluka.`}
                paragraphs={[
                  monument.summary,
                  `Historical context. ${monument.historicalContext}`,
                  `Cultural significance. ${monument.culturalSignificance}`,
                  `Conservation. ${monument.conservationStatus}`,
                ]}
              />
              <Link
                href={`/explore?site=${monument.slug}`}
                className="inline-flex items-center gap-1.5 border border-paper/25 px-3 py-1.5 min-h-11 font-mono text-[10px] uppercase tracking-[0.12em] text-shell/75 transition-colors hover:border-gold hover:text-gold"
              >
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                View on map
              </Link>
              <DossierActionsMenu
                name={monument.name}
                slug={monument.slug}
                plateNumber={monument.plateNumber}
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
                  <Link
                    key={mat}
                    href={`/materials#${mat.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`}
                    title={`All dossiers recording ${mat}`}
                    className="border border-paper/20 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.08em] text-shell/60 transition-colors hover:border-gold hover:text-gold"
                  >
                    {mat}
                  </Link>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              {photoCredit ? (
                <CreditedPhoto credit={photoCredit} priority className="aspect-[4/3]" />
              ) : (
                <ArchivalFrame
                  plateNumber={monument.plateNumber}
                  title={monument.name}
                  caption={monument.archivalVisualLabel}
                  coordinates={monument.coordinatesLabel}
                  variant={getFrameVariant(monument.category)}
                  dark
                />
              )}
              <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-shell/60">
                {monument.coordinatesLabel}
              </p>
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

          {/* The story — concise by design; depth lives on the Evidence page. */}
          <section id="story" className="flex scroll-mt-28 flex-col gap-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-serif text-3xl font-semibold text-ink">The story, briefly</h2>
              <Link href={`${evidenceUrl}#story`} className="font-mono text-[10px] uppercase tracking-[0.12em] text-forest hover:text-terracotta hover:underline">
                Read the full account →
              </Link>
            </div>
            <div className="grid gap-5 md:grid-cols-3">
              <div className="border border-hairline bg-paper p-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-terracotta">Why it matters</p>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">{monument.culturalSignificance}</p>
              </div>
              <div className="border border-hairline bg-paper p-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-terracotta">Living context</p>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">{monument.religiousSocialContext}</p>
              </div>
              <div className="border border-hairline bg-paper p-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-terracotta">Protected today</p>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">{monument.conservationStatus}</p>
              </div>
            </div>
          </section>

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

        {/* Evidence summary — the depth lives on the Evidence page. */}
        <section id="evidence" className="flex scroll-mt-28 flex-col gap-5">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-terracotta" aria-hidden="true" />
            <h2 className="font-serif text-3xl font-semibold text-ink">The evidence, at a glance</h2>
          </div>
          <div className="border border-hairline bg-paper p-6 sm:p-7">
            <p aria-live="polite" className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted">
              {monument.claims.length} claims · {sourceCount} sources
              {Object.entries(claimStatusCounts)
                .map(([status, count]) => ` · ${count} ${status.replaceAll("_", " ")}`)
                .join("")}
            </p>
            <div className="mt-4 flex h-2.5 w-full overflow-hidden border border-hairline bg-ivory print:hidden" role="img" aria-label={`Claim status distribution: ${Object.entries(claimStatusCounts).map(([status, count]) => `${count} ${STATUS_SWATCH[status]?.label ?? status}`).join(", ")}`}>
              {Object.entries(claimStatusCounts).map(([status, count]) => (
                <span key={status} style={{ width: `${(count / monument.claims.length) * 100}%`, backgroundColor: STATUS_SWATCH[status]?.color ?? "#8a8272" }} />
              ))}
            </div>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-muted">
              Every claim in this dossier — with its sources, relations, review dates, and research gaps —
              lives on the dedicated Evidence page. Open it only when you want the receipts.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link href={evidenceUrl} className="inline-flex min-h-11 items-center gap-1.5 bg-forest px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-paper transition-colors hover:bg-forest-deep">
                Open the Evidence page
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link href={`/assistant?monument=${monument.slug}`} className="inline-flex min-h-11 items-center gap-1.5 border border-forest/30 bg-ivory px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-forest transition-colors hover:bg-forest hover:text-paper">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Ask the assistant
              </Link>
              <BookOpen className="sr-only" aria-hidden="true" />
            </div>
          </div>
        </section>

        {/* Going deeper — a short, honest menu instead of a wall of sections. */}
        <section aria-labelledby="deeper-title" className="flex flex-col gap-4">
          <h2 id="deeper-title" className="font-serif text-3xl font-semibold text-ink">Go deeper, only if you want to</h2>
          <div className="grid gap-4 md:grid-cols-3">
            <Link href={`${evidenceUrl}#architecture`} className="group border border-hairline bg-paper p-5 transition-colors hover:border-forest">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-terracotta">Architecture</p>
              <p className="mt-2 font-serif text-xl font-semibold text-ink group-hover:text-terracotta">Annotated structure &amp; materials</p>
              <p className="mt-1 text-xs text-ink-muted">{monument.architecturalStyle}</p>
            </Link>
            <Link href={`${evidenceUrl}#evidence`} className="group border border-hairline bg-paper p-5 transition-colors hover:border-forest">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-terracotta">Evidence &amp; claims</p>
              <p className="mt-2 font-serif text-xl font-semibold text-ink group-hover:text-terracotta">Sources, relations &amp; gaps</p>
              <p className="mt-1 text-xs text-ink-muted">{monument.claims.length} claims · {sourceCount} sources</p>
            </Link>
            <Link href={`${evidenceUrl}#export`} className="group border border-hairline bg-paper p-5 transition-colors hover:border-forest">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-terracotta">Take it with you</p>
              <p className="mt-2 font-serif text-xl font-semibold text-ink group-hover:text-terracotta">Exports, notes &amp; print</p>
              <p className="mt-1 text-xs text-ink-muted">Markdown · JSON · private notes</p>
            </Link>
          </div>
        </section>

        {/* Connected sites — compact */}
        {monument.relatedMonuments.length > 0 ? (
          <section aria-labelledby="related-title" className="flex flex-col gap-4 border-t border-hairline pt-8">
            <h2 id="related-title" className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-forest">
              <Compass className="h-4 w-4 text-terracotta" aria-hidden="true" />
              Connected heritage sites
            </h2>
            <div className="flex flex-wrap gap-2">
              {monument.relatedMonuments.map((rel) => (
                <span key={rel.relatedSlug} className="inline-flex items-center gap-2 border border-hairline bg-paper py-1 pl-3 pr-1">
                  <Link href={`/monuments/${rel.relatedSlug}`} className="font-serif text-base font-semibold text-ink hover:text-terracotta hover:underline">
                    {rel.relatedName}
                  </Link>
                  <Link href={`/monuments?compare=${monument.slug},${rel.relatedSlug}`} className="bg-ivory px-2 py-1 font-mono text-[9px] uppercase tracking-[0.1em] text-terracotta transition-colors hover:bg-terracotta hover:text-paper" aria-label={`Compare ${monument.name} with ${rel.relatedName}`}>
                    Compare
                  </Link>
                </span>
              ))}
            </div>
          </section>
        ) : null}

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

        {/* Deep-dive invite only — downloads live on the Evidence page. */}
        <p className="border border-dashed border-hairline bg-paper/60 px-5 py-4 text-sm leading-relaxed text-ink-muted">
          Want the full record — annotated architecture, every claim with its sources, research gaps,
          the transformation comparison, and Markdown/JSON downloads?{" "}
          <Link href={evidenceUrl} className="font-semibold text-forest underline hover:text-terracotta">
            Continue to the Evidence page →
          </Link>
        </p>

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
