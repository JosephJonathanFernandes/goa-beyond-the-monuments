import type { Metadata } from "next";
import { MonumentDirectoryClient } from "@/components/monuments/MonumentDirectoryClient";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";

export const metadata: Metadata = {
  title: "Monuments Directory",
  description:
    "Searchable directory of Goan monuments with architectural materials, conservation status, and evidence labels.",
};

export default function MonumentsPage() {
  return (
    <div className="bg-ivory py-16">
      <Container className="flex flex-col gap-10">
        <SectionHeader
          eyebrow="Curated Heritage Corpus • Phase 1 Baseline"
          title="Monuments & Archaeological Sites"
          description="Filter verified baseline entries by category, taluka, period, or material. Full 13-section Monument Intelligence Pages and primary archival citations expand in Phases 2 and 3."
        />
        <MonumentDirectoryClient />
      </Container>
    </div>
  );
}
