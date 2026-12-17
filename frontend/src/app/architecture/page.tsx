import type { Metadata } from "next";
import { ArchitectureExplorerClient } from "@/components/architecture/ArchitectureExplorerClient";
import { Container } from "@/components/ui/Container";
import { PageMasthead } from "@/components/ui/PageMasthead";

export const metadata: Metadata = {
  title: "Architecture & Craft",
  description:
    "Interactive structural annotations, construction materials, and climatic craft traditions across Goan monuments and vernacular houses.",
  alternates: { canonical: "/architecture" },
};

export default function ArchitecturePage() {
  return (
    <div>
      <PageMasthead
        crumbs={[{ label: "Home", href: "/" }, { label: "Architecture & Craft" }]}
        index="V"
        eyebrow="The workshop · Materials & craft"
        title="How Goa Was Built"
        description="Inspect structural components, material behavior under the southwest monsoon, and cross-cultural craft traditions using the annotated elevation studies below."
        meta={["04 typologies", "Basalt · laterite · lime · shell", "Monsoon-tested"]}
      />
      <div className="bg-ivory py-14">
        <Container className="flex flex-col gap-12">
          <ArchitectureExplorerClient />
        </Container>
      </div>
    </div>
  );
}
