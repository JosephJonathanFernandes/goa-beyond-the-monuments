import Link from "next/link";
import { ArrowRight, BookOpen, Compass, Layers, Sparkles } from "lucide-react";
import { PerspectivePreview } from "@/components/home/PerspectivePreview";
import { ArchivalFrame } from "@/components/ui/ArchivalFrame";
import { Container } from "@/components/ui/Container";
import { EditorialReveal } from "@/components/ui/EditorialMotion";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import { SectionHeader } from "@/components/ui/SectionHeader";
import {
  BASELINE_MONUMENTS,
  HISTORICAL_ERAS,
  RESEARCH_PILLARS,
  SAMPLE_ASSISTANT_QUESTIONS,
  UNKNOWN_GOA_THEMES,
} from "@/lib/heritage-data";

const FRAME_VARIANTS = {
  "tambdi-surla-mahadeva-temple": "temple",
  "basilica-of-bom-jesus": "basilica",
  "fort-aguada": "fort",
  "chandor-chandrapura-landscape": "excavation",
} as const;

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* 1. Editorial Hero */}
      <section className="border-b border-forest-deep bg-forest text-ivory">
        <Container className="py-16 sm:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="flex flex-col gap-6 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                <span className="border border-gold/40 bg-forest-deep px-3 py-1 font-mono text-[11px] uppercase tracking-[0.18em] text-gold">
                  Digital Heritage Platform • Goa, India
                </span>
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ivory/70">
                  Complete Platform • Phases 1–6
                </span>
              </div>

              <h1 className="font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-paper sm:text-5xl lg:text-6xl">
                GOA: BEYOND THE MONUMENTS
              </h1>

              <p className="font-serif text-2xl italic text-gold sm:text-3xl">
                Every monument has more than one story.
              </p>

              <p className="max-w-2xl text-base leading-relaxed text-ivory/85 sm:text-lg">
                An evidence-based digital museum, historical archive, and geographical explorer
                revealing the layered histories behind Goa&apos;s temples, churches, forts,
                riverine capitals, khazan ecosystems, and traditional villages—grounded in
                transparent sources rather than tourist clichés.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/explore"
                  className="inline-flex items-center gap-2 border border-gold bg-gold px-6 py-3 font-mono text-xs font-medium uppercase tracking-[0.15em] text-forest-deep transition-colors hover:bg-paper"
                >
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  Explore Goa&apos;s Heritage
                </Link>
                <Link
                  href="/perspectives"
                  className="inline-flex items-center gap-2 border border-paper/30 px-6 py-3 font-mono text-xs uppercase tracking-[0.15em] text-paper transition-colors hover:border-gold hover:text-gold"
                >
                  Compare Perspectives
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <ArchivalFrame
                plateNumber="FRONTISPIECE • PLATE 00"
                title="Stratified Landscapes of the Mandovi & Kushavati"
                caption="Phase 1 editorial survey frame. Authentic archival photographs and measured architectural drawings will populate this frame once verified licensing metadata is ingested in Phase 2."
                coordinates="15.500° N, 73.911° E • Goa Heritage Corpus"
                variant="basilica"
                dark
              />
            </div>
          </div>
        </Container>
      </section>

      {/* 2. Research Pillars Strip */}
      <section className="border-b border-hairline bg-paper">
        <Container className="py-12">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {RESEARCH_PILLARS.map((pillar) => (
              <div key={pillar.number} className="flex flex-col gap-2 border-l border-hairline pl-5">
                <span className="font-mono text-xs text-terracotta">{pillar.number}</span>
                <h2 className="font-serif text-xl font-semibold text-ink">{pillar.title}</h2>
                <p className="text-sm leading-relaxed text-ink-muted">{pillar.description}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* 3. Featured Heritage Sites */}
      <section className="border-b border-hairline bg-ivory py-20">
        <Container>
          <div className="flex flex-col justify-between gap-6 pb-12 md:flex-row md:items-end">
            <SectionHeader
              eyebrow="Beyond the Surface"
              title="Baseline Monument Dossiers"
              description="Four anchor heritage sites spanning Kadamba-Yadava stone architecture, coastal fortifications, Jesuit masonry, and riverine archaeology. Every record marks what is established and what awaits archival citation."
            />
            <Link
              href="/monuments"
              className="inline-flex shrink-0 items-center gap-2 border border-forest/30 bg-paper px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-forest transition-colors hover:border-forest hover:bg-forest hover:text-paper"
            >
              View Directory
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            {BASELINE_MONUMENTS.slice(0, 4).map((monument, index) => (
              <EditorialReveal key={monument.slug} delay={index * 0.06}>
                <article className="flex h-full flex-col justify-between border border-hairline bg-paper p-6 sm:p-8">
                  <div className="flex flex-col gap-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
                      <span className="font-mono text-xs uppercase tracking-[0.16em] text-ink-muted">
                        {monument.plateNumber} • {monument.category}
                      </span>
                      <EvidenceBadge status={monument.verificationStatus} />
                    </div>

                    <ArchivalFrame
                      plateNumber={monument.plateNumber}
                      title={monument.name}
                      caption={monument.archivalVisualLabel}
                      coordinates={monument.coordinatesLabel}
                      variant={FRAME_VARIANTS[monument.slug as keyof typeof FRAME_VARIANTS]}
                    />

                    <div className="flex flex-col gap-2">
                      <p className="font-mono text-xs text-terracotta">
                        {monument.region} • {monument.periodLabel}
                      </p>
                      <h3 className="font-serif text-2xl font-semibold text-ink">
                        <Link
                          href={`/monuments/${monument.slug}`}
                          className="hover:text-terracotta hover:underline"
                        >
                          {monument.name}
                        </Link>
                      </h3>
                      <p className="text-sm leading-relaxed text-ink-muted">{monument.summary}</p>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-col gap-3 border-t border-hairline pt-4">
                    <div className="flex flex-wrap gap-2">
                      {monument.primaryMaterials.map((mat) => (
                        <span
                          key={mat}
                          className="border border-hairline bg-ivory px-2.5 py-1 font-mono text-[11px] text-ink-muted"
                        >
                          {mat}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between gap-3 pt-1">
                      <p className="font-mono text-[11px] text-forest">
                        {monument.citationStatus}
                      </p>
                      <Link
                        href={`/monuments/${monument.slug}`}
                        className="inline-flex shrink-0 items-center gap-1 font-mono text-xs uppercase tracking-[0.12em] text-terracotta hover:underline"
                      >
                        Dossier
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              </EditorialReveal>
            ))}
          </div>
        </Container>
      </section>

      {/* 4. Historical Perspective Explorer Preview */}
      <section className="border-b border-hairline bg-linen/70 py-20">
        <Container className="flex flex-col gap-10">
          <SectionHeader
            eyebrow="Multiple Historical Perspectives"
            title="Distinguish Fact, Interpretation, and Silence"
            description="History is rarely a single consensus paragraph. Select a layer below to see how our evidence model separates established observations from scholarly hypotheses and unresolved archival gaps."
          />
          <PerspectivePreview />
        </Container>
      </section>

      {/* 5. Chronological Band */}
      <section className="border-b border-hairline bg-paper py-20">
        <Container className="flex flex-col gap-12">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeader
              eyebrow="Layers of Time"
              title="Goa Across Historical Periods"
              description="From prehistoric Kushavati petroglyphs to modern heritage law, each period left overlapping structural, linguistic, and institutional traces."
            />
            <Link
              href="/timelines"
              className="inline-flex shrink-0 items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-terracotta hover:underline"
            >
              Explore Full Timeline
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {HISTORICAL_ERAS.map((era) => (
              <div
                key={era.slug}
                className="flex flex-col justify-between gap-4 border border-hairline bg-ivory p-6"
              >
                <div className="flex flex-col gap-2">
                  <span className="font-mono text-xs uppercase tracking-[0.14em] text-terracotta">
                    {era.span}
                  </span>
                  <h3 className="font-serif text-xl font-semibold text-ink">{era.title}</h3>
                  <p className="text-sm leading-relaxed text-ink-muted">{era.summary}</p>
                </div>
                <div className="flex flex-col gap-2 border-t border-hairline pt-3">
                  <EvidenceBadge status={era.status} />
                  <p className="font-mono text-[11px] leading-relaxed text-ink-muted">
                    {era.evidenceNote}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* 6. Discover the Unknown Goa */}
      <section className="border-b border-hairline bg-ivory py-20">
        <Container className="flex flex-col gap-12">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeader
              eyebrow="Discover the Unknown Goa"
              title="Beyond Postcards & Coastal Icons"
              description="Goa's deepest heritage often survives in tidal bund engineering, vernacular courtyards, forest groves, and inland trade trails."
            />
            <Link
              href="/stories"
              className="inline-flex shrink-0 items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-forest hover:underline"
            >
              <Layers className="h-4 w-4" aria-hidden="true" />
              Audio Stories &amp; Comparisons
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {UNKNOWN_GOA_THEMES.map((theme) => (
              <article
                key={theme.slug}
                className="flex flex-col justify-between gap-4 border border-hairline bg-paper p-7"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-terracotta">
                      {theme.eyebrow}
                    </span>
                    <EvidenceBadge status={theme.status} />
                  </div>
                  <h3 className="font-serif text-2xl font-semibold text-ink">{theme.title}</h3>
                  <p className="font-mono text-xs text-forest">{theme.regionFocus}</p>
                  <p className="text-sm leading-relaxed text-ink-muted">{theme.summary}</p>
                </div>
                <p className="border-t border-hairline pt-4 text-xs leading-relaxed text-ink">
                  <strong className="font-mono uppercase tracking-wider text-forest">
                    Why it matters:{" "}
                  </strong>
                  {theme.whyItMatters}
                </p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      {/* 7. Heritage Assistant Preview */}
      <section className="bg-forest-deep py-20 text-ivory">
        <Container>
          <div className="grid items-start gap-12 lg:grid-cols-12">
            <div className="flex flex-col gap-5 lg:col-span-5">
              <SectionHeader
                eyebrow="Evidence-Grounded AI • Live RAG"
                title="AI Heritage Assistant"
                description="Answers questions strictly from curated heritage dossiers, citing primary and scholarly sources—and explicitly refusing to guess when verified evidence is missing."
                theme="dark"
              />
              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href="/assistant"
                  className="inline-flex items-center gap-2 border border-gold bg-gold px-5 py-3 font-mono text-xs font-medium uppercase tracking-[0.14em] text-forest-deep transition-colors hover:bg-paper"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Open Heritage Assistant
                </Link>
                <Link
                  href="/sources"
                  className="inline-flex items-center gap-2 border border-paper/25 px-5 py-3 font-mono text-xs uppercase tracking-[0.14em] text-paper transition-colors hover:border-gold hover:text-gold"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  Source Standards
                </Link>
              </div>
            </div>

            <div className="flex flex-col gap-3 lg:col-span-7">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-gold">
                Sample Research Inquiries
              </p>
              <div className="grid gap-3">
                {SAMPLE_ASSISTANT_QUESTIONS.map((question) => (
                  <Link
                    key={question}
                    href="/assistant"
                    className="group flex items-center justify-between gap-4 border border-paper/15 bg-forest/70 px-5 py-4 transition-colors hover:border-gold/60 hover:bg-forest"
                  >
                    <span className="font-serif text-lg text-paper">{question}</span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-gold transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
