import type { Metadata } from "next";
import { StoriesImmersiveClient } from "@/components/immersive/StoriesImmersiveClient";
import { ListenDossier } from "@/components/monuments/ListenDossier";
import { Container } from "@/components/ui/Container";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import { PageMasthead } from "@/components/ui/PageMasthead";
import { UNKNOWN_GOA_THEMES } from "@/lib/heritage-data";

export const metadata: Metadata = {
  title: "Curated Stories & Immersive Essays",
  description:
    "Audio storytelling with transcripts, before-and-after architectural comparisons, and narratives exploring lesser-known Goan heritage.",
  alternates: { canonical: "/stories" },
};

export default function StoriesPage() {
  return (
    <div>
      <PageMasthead
        crumbs={[{ label: "Home", href: "/" }, { label: "Stories & Comparisons" }]}
        index="VI"
        eyebrow="The listening room · Immersive essays"
        title="Curated Heritage Narratives & Comparisons"
        description="Audio essays, before-and-after transformation plates, and thematic dossiers connecting ecological engineering, domestic craft, village traditions, and maritime corridors."
        meta={["Audio + transcript", "Transformation plates", "Living heritage"]}
      />
      <div className="bg-ivory py-14">
        <Container className="flex flex-col gap-16">
          <StoriesImmersiveClient />

        <section className="flex flex-col gap-8 border-t border-hairline pt-14">
          <div className="flex flex-col gap-2">
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta">
              Discover the Unknown Goa
            </span>
            <h2 className="font-serif text-3xl font-semibold text-ink">
              Regional &amp; Living Heritage Themes
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            {UNKNOWN_GOA_THEMES.map((story) => (
              <article
                key={story.slug}
                id={story.slug}
                className="flex scroll-mt-28 flex-col justify-between gap-5 border border-hairline bg-paper p-8"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs uppercase tracking-[0.14em] text-terracotta">
                      {story.eyebrow}
                    </span>
                    <EvidenceBadge status={story.status} />
                  </div>
                  <h3 className="font-serif text-3xl font-semibold text-ink">{story.title}</h3>
                  <p className="font-mono text-xs text-forest">{story.regionFocus}</p>
                  <p className="text-base leading-relaxed text-ink-muted">{story.summary}</p>
                </div>

                <div className="border-t border-hairline pt-4">
                  <p className="text-sm leading-relaxed text-ink">
                    <strong className="font-mono text-xs uppercase tracking-wider text-forest">
                      Historical Significance:{" "}
                    </strong>
                    {story.whyItMatters}
                  </p>
                  <div className="mt-4">
                    <ListenDossier
                      tone="light"
                      title={`${story.title}. ${story.regionFocus}.`}
                      paragraphs={[story.summary, `Historical significance. ${story.whyItMatters}`]}
                    />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </Container>
      </div>
    </div>
  );
}
