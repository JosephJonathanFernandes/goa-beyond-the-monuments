import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  BookOpen,
  Compass,
  Layers,
  MoveUpRight,
  Quote,
  Sparkles,
} from "lucide-react";
import { CabinetShowcase } from "@/components/home/CabinetShowcase";
import { ContinueReading } from "@/components/home/ContinueReading";
import { HeroAtlas } from "@/components/home/HeroAtlas";
import { TimeLens } from "@/components/home/TimeLens";
import { Container } from "@/components/ui/Container";
import { CreditedPhoto } from "@/components/ui/CreditedPhoto";
import { MONUMENT_PHOTOS } from "@/lib/photos";
import { EditorialReveal } from "@/components/ui/EditorialMotion";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import { SectionHeader } from "@/components/ui/SectionHeader";
import {
  BASELINE_MONUMENTS,
  RESEARCH_PILLARS,
  SAMPLE_ASSISTANT_QUESTIONS,
  UNKNOWN_GOA_THEMES,
} from "@/lib/heritage-data";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const MARQUEE_ITEMS = [
  "Established fact",
  "Scholarly interpretation",
  "Oral tradition",
  "Documented evidence gap",
  "Primary archive",
  "Measured plate",
  "No fabricated citations",
];

const EPISTEMIC_KEY = [
  {
    status: "verified" as const,
    label: "Verified",
    body: "Physically verifiable attributes, dated inscriptions, and institutional records.",
    dot: "bg-forest",
  },
  {
    status: "scholarly_interpretation" as const,
    label: "Interpretation",
    body: "Named scholarly theses, presented as arguments rather than settled fact.",
    dot: "bg-gold",
  },
  {
    status: "oral_tradition" as const,
    label: "Oral memory",
    body: "Community narratives that carry meaning but are not documentary records.",
    dot: "bg-terracotta",
  },
  {
    status: "evidence_gap" as const,
    label: "Silence",
    body: "What the archive does not know, stated plainly instead of invented.",
    dot: "bg-ink-muted",
  },
];

const GAP_NOTES = [
  BASELINE_MONUMENTS.find((m) => m.slug === "tambdi-surla-mahadeva-temple"),
  BASELINE_MONUMENTS.find((m) => m.slug === "usgalimal-rock-engravings"),
  BASELINE_MONUMENTS.find((m) => m.slug === "se-cathedral-old-goa"),
].filter(Boolean);

export default function HomePage() {
  return (
    <div className="flex flex-col">
      <HeroAtlas />
      <ContinueReading />

      {/* Credited photography strip — the atlas, first */}
      <section aria-label="Photographs from the dossiers" className="border-b border-hairline bg-paper py-10">
        <Container>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow text-terracotta">The atlas, in photographs</p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-ink">Stone you can stand in front of</h2>
            </div>
            <Link href="/credits" className="font-mono text-[10px] uppercase tracking-[0.12em] text-forest hover:text-terracotta hover:underline">
              Photo credits →
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            {["basilica-of-bom-jesus", "fort-aguada", "tambdi-surla-mahadeva-temple"].map((slug) => {
              const credit = MONUMENT_PHOTOS[slug];
              const monument = BASELINE_MONUMENTS.find((m) => m.slug === slug);
              if (!credit || !monument) return null;
              return (
                <Link key={slug} href={`/monuments/${slug}`} className="group block">
                  <CreditedPhoto credit={credit} className="aspect-[4/3] transition-transform duration-500 group-hover:scale-[1.01]" />
                  <span className="mt-2 block font-serif text-lg font-semibold text-ink group-hover:text-terracotta group-hover:underline">
                    {monument.name}
                  </span>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                    {monument.plateNumber} · {monument.category} · {monument.taluka}
                  </span>
                </Link>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Evidence marquee */}
      <div className="overflow-hidden border-b border-hairline bg-paper py-3.5">
        <div className="marquee-track flex w-max items-center">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex items-center" aria-hidden={copy === 1}>
              {MARQUEE_ITEMS.map((item) => (
                <span key={`${copy}-${item}`} className="flex items-center">
                  <span className="whitespace-nowrap px-5 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
                    {item}
                  </span>
                  <span className="text-gold" aria-hidden="true">
                    ◆
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Preface + epistemic key */}
      <section className="relative overflow-hidden bg-ivory py-20 sm:py-28">
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/3 hairline-grid opacity-40 lg:block" />
        <Container className="relative grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <p className="eyebrow text-terracotta">Preface — On reading stone</p>
            <h2 className="mt-5 max-w-[16ch] font-serif text-[clamp(2.6rem,5vw,4.6rem)] font-medium leading-[0.98] tracking-tight text-ink">
              A monument is a document. We read it{" "}
              <em className="font-light text-terracotta">aloud</em>.
            </h2>

            <div className="mt-8 flex flex-col gap-5 border-l-2 border-gold/60 pl-5 text-[15px] leading-relaxed text-ink-muted">
              <p>
                Most guides begin and end with a postcard. This archive begins with the
                uncomfortable questions: who cut the stone, who paid for it, who was written out
                of the record, and which parts of the story simply do not survive?
              </p>
              <p>
                Eight dossiers, six historical eras, seven evidence classes, and a refusal to
                invent what is missing. Everything else follows from that discipline.
              </p>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-5">
              <Link href="/about" className="btn-dark">
                Read our method
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/sources"
                className="link-underline font-mono text-[10px] uppercase tracking-[0.18em] text-terracotta"
              >
                Source standards
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="plate-frame border border-hairline bg-paper p-6 shadow-[0_30px_80px_-60px_rgba(10,31,23,0.6)] sm:p-8">
              <div className="flex items-center justify-between border-b border-hairline pb-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
                  How to read this archive
                </span>
                <BookOpen className="h-4 w-4 text-terracotta" aria-hidden="true" />
              </div>

              <ul className="mt-2 divide-y divide-hairline">
                {EPISTEMIC_KEY.map((row, index) => (
                  <li key={row.status} className="flex gap-4 py-4">
                    <span className="font-mono text-[10px] tabular-nums text-terracotta">
                      0{index + 1}
                    </span>
                    <div className="flex min-w-0 flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${row.dot}`} aria-hidden="true" />
                        <span className="font-serif text-lg font-semibold text-ink">
                          {row.label}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed text-ink-muted">{row.body}</p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-2 flex items-center justify-between border-t border-hairline pt-4">
                <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink-muted">
                  Five status tiers · zero hidden scoring
                </span>
                <Link
                  href="/sources"
                  className="font-mono text-[9px] uppercase tracking-[0.16em] text-forest hover:underline"
                >
                  Full registry →
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Collection cabinet */}
      <section className="relative overflow-hidden bg-forest-deep py-20 text-shell sm:py-28">
        <div className="absolute inset-0 opacity-[0.06] azulejo" aria-hidden="true" />
        <Container className="relative flex flex-col gap-12">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeader
              eyebrow="The collection · Plates I–VIII"
              title="Eight sites. One coastline. Many centuries."
              description="Move through the cabinet: a mortaredless basalt temple, a Jesuit basilica, estuarine forts, a Deccan mosque, a riverine capital, and prehistoric rock art."
              theme="dark"
            />
            <Link
              href="/monuments"
              className="inline-flex shrink-0 items-center gap-2 border border-paper/25 px-5 py-3 font-mono text-[10px] uppercase tracking-[0.16em] text-shell/75 transition-colors hover:border-gold hover:text-gold"
            >
              Browse all dossiers
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <CabinetShowcase />
        </Container>
      </section>

      {/* Time lens */}
      <section className="bg-paper py-20 sm:py-28">
        <Container className="flex flex-col gap-12">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeader
              eyebrow="The time lens · Six strata"
              title="Goa is not one history. It is six, layered."
              description="Scrub through the strata. Each one carries a different kind of evidence — and a different kind of uncertainty."
            />
            <Link
              href="/timelines"
              className="inline-flex shrink-0 items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-terracotta hover:underline"
            >
              Open the full chronology
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <TimeLens />
        </Container>
      </section>

      {/* Research pillars */}
      <section className="border-y border-hairline bg-linen/60 py-20 sm:py-24">
        <Container className="flex flex-col gap-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeader
              eyebrow="Four editorial commitments"
              title="The rules behind the reading"
            />
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
              Applied to every dossier, every claim
            </span>
          </div>

          <div className="grid gap-x-10 gap-y-0 md:grid-cols-2">
            {RESEARCH_PILLARS.map((pillar) => (
              <EditorialReveal key={pillar.number}>
                <div className="group flex gap-5 border-t border-hairline py-7 transition-colors hover:border-terracotta/50">
                  <span className="font-serif text-3xl leading-none text-terracotta/70 transition-colors group-hover:text-terracotta">
                    {pillar.number}
                  </span>
                  <div className="flex flex-col gap-2">
                    <h3 className="font-serif text-xl font-semibold text-ink">
                      {pillar.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-ink-muted">
                      {pillar.description}
                    </p>
                  </div>
                  <MoveUpRight
                    className="ml-auto h-4 w-4 shrink-0 self-start text-ink-muted/40 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-terracotta"
                    aria-hidden="true"
                  />
                </div>
              </EditorialReveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Unknown Goa */}
      <section className="bg-ivory py-20 sm:py-28">
        <Container className="flex flex-col gap-12">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeader
              eyebrow="Beyond the postcards"
              title="The Goa that never made the guidebook"
              description="Tidal engineering, oyster-shell windows, forest-edge shrines, and river corridors — heritage that lives outside the monument precinct."
            />
            <Link
              href="/stories"
              className="inline-flex shrink-0 items-center gap-2 border border-forest/25 px-5 py-3 font-mono text-[10px] uppercase tracking-[0.16em] text-forest transition-colors hover:border-forest hover:bg-forest hover:text-paper"
            >
              <Layers className="h-4 w-4" aria-hidden="true" />
              Stories &amp; comparisons
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {UNKNOWN_GOA_THEMES.map((theme, index) => (
              <EditorialReveal key={theme.slug} delay={index * 0.04}>
                <article className="group flex h-full flex-col justify-between gap-6 border border-hairline bg-paper p-7 lift">
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-terracotta">
                        {theme.eyebrow}
                      </span>
                      <EvidenceBadge status={theme.status} />
                    </div>
                    <h3 className="font-serif text-2xl font-semibold leading-tight text-ink sm:text-[1.7rem]">
                      {theme.title}
                    </h3>
                    <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-forest">
                      {theme.regionFocus}
                    </p>
                    <p className="text-sm leading-relaxed text-ink-muted">{theme.summary}</p>
                  </div>
                  <p className="border-t border-hairline pt-4 text-xs leading-relaxed text-ink">
                    <strong className="font-mono text-[9px] uppercase tracking-[0.14em] text-forest">
                      Why it matters /{" "}
                    </strong>
                    {theme.whyItMatters}
                  </p>
                </article>
              </EditorialReveal>
            ))}
          </div>
        </Container>
      </section>

      {/* What we do not know */}
      <section className="relative overflow-hidden bg-forest py-20 text-shell sm:py-24">
        <div
          className="pointer-events-none absolute -right-24 top-1/2 h-[28rem] w-[28rem] -translate-y-1/2 rounded-full bg-gold/10 blur-3xl"
          aria-hidden="true"
        />
        <Container className="relative flex flex-col gap-10">
          <div className="flex items-start gap-4">
            <Quote className="mt-1 h-8 w-8 shrink-0 text-gold" aria-hidden="true" />
            <div>
              <p className="eyebrow text-gold">The honest margin</p>
              <h2 className="mt-3 max-w-2xl font-serif text-3xl font-semibold leading-tight text-paper sm:text-4xl">
                What this archive still does not know
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-shell/70">
                Gaps are treated as findings, not failures. These are some of the open questions
                we refuse to answer with confident fiction.
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {GAP_NOTES.map((monument) =>
              monument ? (
                <Link
                  key={monument.slug}
                  href={`/monuments/${monument.slug}`}
                  className="group flex flex-col gap-4 border border-paper/15 bg-forest-deep/50 p-6 transition-colors hover:border-gold/50"
                >
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-gold">
                    {monument.plateNumber} · Open question
                  </span>
                  <p className="font-serif text-xl font-medium leading-snug text-paper">
                    {monument.knownResearchGaps}
                  </p>
                  <span className="mt-auto inline-flex items-center gap-2 border-t border-paper/15 pt-3 font-mono text-[9px] uppercase tracking-[0.14em] text-shell/55 group-hover:text-gold">
                    Inspect the dossier
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </span>
                </Link>
              ) : null
            )}
          </div>
        </Container>
      </section>

      {/* Assistant */}
      <section className="bg-forest-void py-20 text-shell sm:py-28">
        <Container className="grid items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow text-gold">Evidence-grounded AI · live RAG</p>
            <h2 className="mt-5 font-serif text-[clamp(2.8rem,5vw,4.4rem)] font-medium leading-[0.95] text-paper">
              Ask the archive
              <span className="text-gold">.</span>
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-shell/70">
              A research companion bound to approved records only. It cites what it uses,
              separates fact from interpretation — and refuses to guess when the evidence runs
              out.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/assistant" className="btn-primary">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Open the assistant
              </Link>
              <Link
                href="/explore"
                className="inline-flex items-center gap-2 border border-paper/25 px-5 py-3 font-mono text-[10px] uppercase tracking-[0.16em] text-shell/75 transition-colors hover:border-gold hover:text-gold"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                Use the map
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-shell/60">
              Start with a real research question
            </p>
            <div className="border-t border-paper/15">
              {SAMPLE_ASSISTANT_QUESTIONS.map((question, index) => (
                <Link
                  key={question}
                  href={`/assistant?q=${encodeURIComponent(question)}`}
                  className="group flex items-center justify-between gap-5 border-b border-paper/15 py-4 transition-colors hover:bg-paper/[0.04]"
                >
                  <span className="flex items-baseline gap-4">
                    <span className="font-mono text-[10px] tabular-nums text-gold">
                      0{index + 1}
                    </span>
                    <span className="font-serif text-lg text-shell/85 transition-colors group-hover:text-paper sm:text-xl">
                      {question}
                    </span>
                  </span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-gold transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
