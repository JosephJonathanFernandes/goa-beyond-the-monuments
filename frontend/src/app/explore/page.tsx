import type { Metadata } from "next";
import { Suspense } from "react";
import { HeritageExplorerClient } from "@/components/explore/HeritageExplorerClient";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";

export const metadata: Metadata = {
  title: "Explore Heritage Map",
  description:
    "Interactive MapLibre GL geographical heritage explorer for Goa across regions, historical periods, architectural styles, and significance.",
};

export default function ExplorePage() {
  return (
    <div className="bg-ivory py-16">
      <Container className="flex flex-col gap-10">
        <SectionHeader
          eyebrow="Phase 3 • Interactive Geographical Discovery"
          title="Explore Goa's Heritage Landscape"
          description="Filter monuments and archaeological sites across talukas, historical eras, categories, and legal protection statuses—then inspect each site's full evidence dossier."
        />
        <Suspense
          fallback={
            <div className="border border-hairline bg-paper p-8 font-mono text-xs text-ink-muted">
              Loading interactive heritage map...
            </div>
          }
        >
          <HeritageExplorerClient />
        </Suspense>
      </Container>
    </div>
  );
}
