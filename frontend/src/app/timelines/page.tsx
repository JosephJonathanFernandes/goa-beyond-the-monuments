import type { Metadata } from "next";
import Link from "next/link";
import { CinematicTimelineClient } from "@/components/immersive/CinematicTimelineClient";
import { Container } from "@/components/ui/Container";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import { PageMasthead } from "@/components/ui/PageMasthead";
import { BASELINE_MONUMENTS, HISTORICAL_ERAS } from "@/lib/heritage-data";

/** Monuments with at least one dated event in each era (from the records). */
const MONUMENTS_BY_ERA: Record<string, typeof BASELINE_MONUMENTS> = {};
for (const era of HISTORICAL_ERAS) {
  MONUMENTS_BY_ERA[era.slug] = BASELINE_MONUMENTS.filter((m) =>
    m.events.some((event) => event.eraSlug === era.slug)
  );
}

export const metadata: Metadata = {
  title: "Historical Timelines",
  description:
    "Interactive chronological exploration of Goa across prehistoric, Early Historic, Kadamba, Deccan, Portuguese, and post-1961 eras.",
  alternates: { canonical: "/timelines" },
};

export default function TimelinesPage() {
  return (
    <div>
      <PageMasthead
        crumbs={[{ label: "Home", href: "/" }, { label: "Historical Timelines" }]}
        index="IV"
        eyebrow="The time lens · Six strata"
        title="Historical Timelines of Goa"
        description="Scrub across Goa's historical eras and inspect how dates are established — epigraphy, stratigraphy, chronicles, liberation history, or open chronological uncertainty."
        meta={["06 eras", "c. 1st millennium BCE — present", "Evidence basis stated"]}
      />
      <div className="bg-ivory py-14">
        <Container className="flex flex-col gap-14">
          <CinematicTimelineClient />

        <section aria-label="Liberation and struggle history" className="border border-hairline bg-forest p-6 text-shell sm:p-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold">1946–1987 · Resistance, liberation, statehood</p>
          <h2 className="mt-3 font-serif text-3xl font-semibold text-paper">Read the liberation story in full</h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-shell/80">
            The final era begins with the end of Portuguese rule. Open the dedicated history for satyagraha, the 15 August 1955 crossings, Operation Vijay, treaty recognition, the 1967 Opinion Poll, and the archival gaps that remain.
          </p>
          <Link href="/liberation" className="mt-5 inline-flex items-center gap-2 border border-gold/50 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-gold transition-colors hover:bg-gold hover:text-forest-void">
            Open Goa Liberation &amp; Struggle History →
          </Link>
        </section>

        <div className="relative flex flex-col gap-6 border-l-2 border-hairline pl-6 sm:pl-10">
            {HISTORICAL_ERAS.map((era, index) => (
              <article
                key={era.slug}
                id={`era-${era.slug}`}
                className="relative scroll-mt-28 border border-hairline bg-paper p-6 sm:p-8"
              >
                <span
                  className="absolute -left-[33px] top-8 h-3.5 w-3.5 rounded-full border-2 border-paper bg-terracotta sm:-left-[49px]"
                  aria-hidden="true"
                />
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-ink-muted">
                      ERA 0{index + 1}
                    </span>
                    <span className="font-mono text-xs uppercase tracking-[0.14em] text-terracotta">
                      {era.span}
                    </span>
                  </div>
                  <EvidenceBadge status={era.status} />
                </div>

                <h2 className="mt-4 font-serif text-2xl font-semibold text-ink sm:text-3xl">
                  {era.title}
                </h2>
                <p className="mt-3 max-w-3xl text-base leading-relaxed text-ink-muted">
                  {era.summary}
                </p>
                <p className="mt-4 border-t border-hairline pt-3 font-mono text-xs text-forest">
                  Evidence basis: {era.evidenceNote}
                </p>
                {MONUMENTS_BY_ERA[era.slug]?.length ? (
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                      Dossiers with events in this era:
                    </span>
                    {MONUMENTS_BY_ERA[era.slug].map((monument) => (
                      <Link
                        key={monument.slug}
                        href={`/monuments/${monument.slug}#timeline`}
                        className="border border-hairline bg-ivory px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-forest transition-colors hover:border-forest hover:bg-forest hover:text-paper"
                      >
                        {monument.name}
                      </Link>
                    ))}
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        </Container>
      </div>
    </div>
  );
}
