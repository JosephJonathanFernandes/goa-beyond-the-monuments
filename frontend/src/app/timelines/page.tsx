import type { Metadata } from "next";
import { CinematicTimelineClient } from "@/components/immersive/CinematicTimelineClient";
import { Container } from "@/components/ui/Container";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import { PageMasthead } from "@/components/ui/PageMasthead";
import { HISTORICAL_ERAS } from "@/lib/heritage-data";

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
        index="IV"
        eyebrow="The time lens · Six strata"
        title="Historical Timelines of Goa"
        description="Scrub across Goa's historical eras and inspect how dates are established — epigraphy, stratigraphy, chronicles, or open chronological uncertainty."
        meta={["06 eras", "c. 1st millennium BCE — present", "Evidence basis stated"]}
      />
      <div className="bg-ivory py-14">
        <Container className="flex flex-col gap-14">
          <CinematicTimelineClient />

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
              </article>
            ))}
          </div>
        </Container>
      </div>
    </div>
  );
}
