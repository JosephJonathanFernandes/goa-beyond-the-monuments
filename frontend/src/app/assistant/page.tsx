import type { Metadata } from "next";
import { Suspense } from "react";
import { HeritageAssistantClient } from "@/components/assistant/HeritageAssistantClient";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";

export const metadata: Metadata = {
  title: "AI Heritage Assistant",
  description:
    "Citation-grounded RAG Heritage Assistant for Goan monuments, history, architecture, and source comparison.",
};

export default function AssistantPage() {
  return (
    <div className="bg-ivory py-16">
      <Container className="flex flex-col gap-12">
        <SectionHeader
          eyebrow="Phase 5 • Retrieval-Augmented Generation (RAG)"
          title="AI Heritage Assistant"
          description="A source-bound research companion answering exclusively from approved Goan heritage dossiers and citations—explicitly acknowledging gaps and refusing speculation when evidence is unavailable."
        />
        <Suspense
          fallback={
            <div className="border border-hairline bg-paper p-8 font-mono text-xs text-ink-muted">
              Loading Heritage Assistant index...
            </div>
          }
        >
          <HeritageAssistantClient />
        </Suspense>
      </Container>
    </div>
  );
}
