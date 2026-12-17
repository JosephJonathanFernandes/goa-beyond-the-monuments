import type { Metadata } from "next";
import { PerspectiveExplorerClient } from "@/components/perspectives/PerspectiveExplorerClient";
import { RelationshipGraphClient } from "@/components/perspectives/RelationshipGraphClient";
import { Container } from "@/components/ui/Container";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import { PageMasthead } from "@/components/ui/PageMasthead";

export const metadata: Metadata = {
  title: "Historical Perspectives",
  description:
    "Explore established historical facts, competing scholarly interpretations, oral traditions, documented gaps, and monument relationships across Goan history.",
  alternates: { canonical: "/perspectives" },
};

const METHODOLOGY_STEPS = [
  {
    title: "Establish Baseline Facts",
    status: "verified" as const,
    body: "Document physically verifiable attributes, dated inscriptions, and excavated stratigraphy without extrapolating beyond what the material record shows.",
  },
  {
    title: "Attribute Competing Scholarship",
    status: "scholarly_interpretation" as const,
    body: "When credible historians disagree on chronology, patronage, or political motive, present each thesis with its named author, institution, and supporting evidence.",
  },
  {
    title: "Honor Oral Traditions Without Conflation",
    status: "oral_tradition" as const,
    body: "Record community narratives and village memories explicitly as oral history—essential to cultural meaning, yet clearly distinct from contemporary dated documents.",
  },
  {
    title: "Publish Evidence Gaps",
    status: "evidence_gap" as const,
    body: "Where archaeological layers remain unexcavated or colonial records omit subaltern perspectives, explicitly state what is unknown rather than filling silence with speculation.",
  },
];

export default function PerspectivesPage() {
  return (
    <div>
      <PageMasthead
        crumbs={[{ label: "Home", href: "/" }, { label: "Historical Perspectives" }]}
        index="VII"
        eyebrow="The debate table · Multiple histories"
        title="Every Monument Has More Than One Story"
        description="Select a historical subject to separate established baseline facts from scholarly interpretations, oral traditions, and explicit gaps — and inspect the sources behind every claim."
        meta={["Fact / interpretation / memory", "Named attribution", "Open gaps published"]}
      />
      <div className="bg-ivory py-14">
        <Container className="flex flex-col gap-16">
          <PerspectiveExplorerClient />

        <div className="border-t border-hairline pt-14">
          <RelationshipGraphClient />
        </div>

        <section className="flex flex-col gap-6 border-t border-hairline pt-14">
          <h2 className="font-serif text-3xl font-semibold text-ink">
            How Perspectives Are Evaluated
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            {METHODOLOGY_STEPS.map((step) => (
              <div
                key={step.title}
                className="flex flex-col gap-3 border border-hairline bg-paper p-6"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-serif text-xl font-semibold text-ink">{step.title}</h3>
                  <EvidenceBadge status={step.status} />
                </div>
                <p className="text-sm leading-relaxed text-ink-muted">{step.body}</p>
              </div>
            ))}
          </div>
        </section>
      </Container>
      </div>
    </div>
  );
}
