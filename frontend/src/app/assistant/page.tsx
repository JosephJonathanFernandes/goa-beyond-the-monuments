import type { Metadata } from "next";
import { HeritageAssistantClient } from "@/components/assistant/HeritageAssistantClient";
import { Container } from "@/components/ui/Container";
import { PageMasthead } from "@/components/ui/PageMasthead";

export const metadata: Metadata = {
  title: "AI Heritage Assistant",
  description:
    "Citation-grounded RAG Heritage Assistant for Goan monuments, history, architecture, and source comparison.",
  alternates: { canonical: "/assistant" },
};

export default function AssistantPage() {
  return (
    <div>
      <PageMasthead
        crumbs={[{ label: "Home", href: "/" }, { label: "AI Heritage Assistant" }]}
        index="IX"
        eyebrow="The research desk · Evidence-grounded AI"
        title="AI Heritage Assistant"
        description="A source-bound research companion answering exclusively from approved Goan heritage dossiers and citations — explicitly acknowledging gaps and refusing speculation when evidence is unavailable."
        meta={["Approved corpus only", "Fact / interpretation separated", "Honest refusal"]}
      />
      <div className="bg-ivory py-14">
        <Container className="flex flex-col gap-12">
          <HeritageAssistantClient />
        </Container>
      </div>
    </div>
  );
}
