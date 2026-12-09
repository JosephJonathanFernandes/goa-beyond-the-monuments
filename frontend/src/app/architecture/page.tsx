import type { Metadata } from "next";
import { ArchitectureExplorerClient } from "@/components/architecture/ArchitectureExplorerClient";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";

export const metadata: Metadata = {
  title: "Architecture & Craft",
  description:
    "Interactive structural annotations, construction materials, and climatic craft traditions across Goan monuments and vernacular houses.",
};

export default function ArchitecturePage() {
  return (
    <div className="bg-ivory py-16">
      <Container className="flex flex-col gap-12">
        <SectionHeader
          eyebrow="Phase 3 • Interactive Architectural Exploration"
          title="How Goa Was Built"
          description="Inspect structural components, material behavior under the southwest monsoon, and cross-cultural craft traditions using the interactive elevation diagrams below."
        />
        <ArchitectureExplorerClient />
      </Container>
    </div>
  );
}
