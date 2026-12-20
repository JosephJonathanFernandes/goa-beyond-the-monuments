import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Layers } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { Container } from "@/components/ui/Container";
import { PageMasthead } from "@/components/ui/PageMasthead";
import { BASELINE_MONUMENTS } from "@/lib/heritage-data";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Materials Index",
  description:
    "Every building material recorded across the atlas's dossiers — which monuments use it, and in what structural role.",
  alternates: { canonical: "/materials" },
};

interface MaterialEntry {
  material: string;
  monuments: Array<{ slug: string; name: string; plateNumber: string }>;
}

/** Group dossiers by each primary material they record. */
function buildIndex(): MaterialEntry[] {
  const byMaterial = new Map<string, MaterialEntry>();
  for (const monument of BASELINE_MONUMENTS) {
    for (const material of monument.primaryMaterials) {
      const entry =
        byMaterial.get(material) ??
        ({ material, monuments: [] } as MaterialEntry);
      entry.monuments.push({
        slug: monument.slug,
        name: monument.name,
        plateNumber: monument.plateNumber,
      });
      byMaterial.set(material, entry);
    }
  }
  return [...byMaterial.values()].sort((a, b) => a.material.localeCompare(b.material));
}

const INDEX = buildIndex();

const ITEM_LIST_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Goa heritage materials index",
  numberOfItems: INDEX.length,
  itemListElement: INDEX.map((entry, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: entry.material,
    url: absoluteUrl("/materials"),
  })),
};

export default function MaterialsPage() {
  return (
    <div>
      <JsonLd data={ITEM_LIST_JSON_LD} />
      <PageMasthead
        crumbs={[{ label: "Home", href: "/" }, { label: "Materials Index" }]}
        index="XII"
        eyebrow="The workshop · Material record"
        title="Materials Index"
        description="Goa's monuments are built from a small family of stones, lime, and shell. This index gathers every primary material the dossiers record — choose one to see which monuments depend on it."
        meta={[`${INDEX.length} recorded materials`, "From the dossiers only", "Nothing extrapolated"]}
      />
      <div className="bg-ivory py-14">
        <Container className="flex flex-col gap-10">
          <section aria-label="Materials recorded in the dossiers">
            <div className="grid gap-5 md:grid-cols-2">
              {INDEX.map((entry) => (
                <article
                  key={entry.material}
                  id={entry.material.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}
                  className="flex scroll-mt-28 flex-col gap-4 border border-hairline bg-paper p-6"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="flex items-center gap-2 font-serif text-2xl font-semibold text-ink">
                      <Layers className="h-5 w-5 shrink-0 text-terracotta" aria-hidden="true" />
                      {entry.material}
                    </h2>
                    <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                      {entry.monuments.length}{" "}
                      {entry.monuments.length === 1 ? "dossier" : "dossiers"}
                    </span>
                  </div>
                  <ul className="flex flex-col">
                    {entry.monuments.map((monument) => (
                      <li key={monument.slug} className="border-t border-hairline py-2.5 first:border-t-0">
                        <Link
                          href={`/monuments/${monument.slug}/evidence#architecture`}
                          className="group flex items-center justify-between gap-3"
                        >
                          <span>
                            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-terracotta">
                              {monument.plateNumber}
                            </span>{" "}
                            <span className="font-serif text-lg font-semibold text-ink group-hover:text-terracotta group-hover:underline">
                              {monument.name}
                            </span>
                          </span>
                          <ArrowRight
                            className="h-4 w-4 shrink-0 text-forest transition-transform group-hover:translate-x-1"
                            aria-hidden="true"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>

          <p className="border border-hairline bg-paper p-5 font-mono text-xs leading-relaxed text-ink-muted">
            Materials are grouped exactly as the dossiers record them — when
            two records name the same substance differently, both entries
            appear. Pair this index with the{" "}
            <Link href="/architecture" className="text-forest underline hover:text-terracotta">
              Architecture workshop
            </Link>{" "}
            for how those materials behave under the monsoon.
          </p>
        </Container>
      </div>
    </div>
  );
}
