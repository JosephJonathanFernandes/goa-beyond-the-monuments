import type { Metadata } from "next";
import { HeritageExplorerClient } from "@/components/explore/HeritageExplorerClient";
import { Container } from "@/components/ui/Container";
import { PageMasthead } from "@/components/ui/PageMasthead";

export const metadata: Metadata = {
  title: "Explore Heritage Map",
  description:
    "Interactive MapLibre GL geographical heritage explorer for Goa across regions, historical periods, architectural styles, and significance.",
  alternates: { canonical: "/explore" },
};

export default function ExplorePage() {
  return (
    <div>
      <PageMasthead
        crumbs={[{ label: "Home", href: "/" }, { label: "Explore" }]}
        index="III"
        eyebrow="The atlas · Interactive geography"
        title="Explore Goa's Heritage Landscape"
        description="Filter monuments and archaeological sites across talukas, historical eras, categories, and legal protection statuses — then open each site's full evidence dossier."
        meta={["08 mapped sites", "MapLibre GL", "SRID 4326", "Taluka facets"]}
      />
      <div className="bg-ivory py-14">
        <Container className="flex flex-col gap-10">
          <HeritageExplorerClient />
        </Container>
      </div>
    </div>
  );
}
