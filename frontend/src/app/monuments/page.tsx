import type { Metadata } from "next";
import { MonumentDirectoryClient } from "@/components/monuments/MonumentDirectoryClient";
import { JsonLd } from "@/components/seo/JsonLd";
import { Container } from "@/components/ui/Container";
import { PageMasthead } from "@/components/ui/PageMasthead";
import { BASELINE_MONUMENTS } from "@/lib/heritage-data";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Monuments Directory",
  description:
    "Searchable directory of Goan monuments with architectural materials, conservation status, and evidence labels.",
  alternates: { canonical: "/monuments" },
};

export default function MonumentsPage() {
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Goa monument dossiers",
    numberOfItems: BASELINE_MONUMENTS.length,
    itemListElement: BASELINE_MONUMENTS.map((monument, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: monument.name,
      url: absoluteUrl(`/monuments/${monument.slug}`),
    })),
  };

  return (
    <div>
      <JsonLd data={itemListJsonLd} />
      <PageMasthead
        crumbs={[{ label: "Home", href: "/" }, { label: "Monuments & Archaeological Sites" }]}
        index="II"
        eyebrow="The collection · Curated baseline"
        title="Monuments & Archaeological Sites"
        description="Filter verified baseline entries by category, taluka, period, or material. Each dossier separates physical evidence from interpretation and marks what research has not yet resolved."
        meta={["08 dossiers", "05 talukas", "06 eras", "Every claim sourced"]}
      />
      <div className="bg-ivory py-14">
        <Container className="flex flex-col gap-10">
          <MonumentDirectoryClient />
        </Container>
      </div>
    </div>
  );
}
