import type { Metadata } from "next";
import { EditorialCmsClient } from "@/components/admin/EditorialCmsClient";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";

export const metadata: Metadata = {
  title: "Editorial CMS & Review",
  description:
    "Human-in-the-loop editorial verification queue, monument draft intake, and source attribution management.",
  alternates: { canonical: "/admin" },
};

export default function AdminCmsPage() {
  return (
    <div className="bg-ivory py-16">
      <Container className="flex flex-col gap-10">
        <SectionHeader
          as="h1"
          eyebrow="Phase 2 • Content Management & Editorial Integrity"
          title="Editorial Verification CMS"
          description="Manage monument drafts, attach source attribution, and enforce human verification before any curated, community, or AI-assisted entry goes live."
        />
        <EditorialCmsClient />
      </Container>
    </div>
  );
}
