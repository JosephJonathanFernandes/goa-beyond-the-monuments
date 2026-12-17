import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { PageMasthead } from "@/components/ui/PageMasthead";

export const metadata: Metadata = {
  title: "About & Methodology",
  description:
    "Project philosophy, research integrity standards, editorial verification workflow, and phased roadmap for GOA: BEYOND THE MONUMENTS.",
  alternates: { canonical: "/about" },
};

const DESIGN_PRINCIPLES = [
  "Historical integrity over storytelling convenience.",
  "Evidence over unsupported claims.",
  "Multiple perspectives over one-sided narratives.",
  "Exploration over information dumping.",
  "Education without unnecessary academic complexity.",
  "Beautiful design without compromising usability.",
  "Accessibility for different age groups and technical abilities.",
];

const WORKFLOW_STATES = [
  {
    step: "1. Draft / Ingestion",
    detail:
      "Curated research notes, community contributions, or AI-assisted summaries enter solely as unpublished drafts.",
  },
  {
    step: "2. Source & Rights Verification",
    detail:
      "Every historical claim is attached to a source record with evidence category, page reference, and copyright/licensing clearance for media.",
  },
  {
    step: "3. Epistemic Labeling",
    detail:
      "Reviewers assign explicit epistemic status (Verified, Scholarly Interpretation, Oral Tradition, Disputed, or Evidence Gap)—and check colonial-era documents for institutional bias.",
  },
  {
    step: "4. Editorial Sign-Off",
    detail:
      "Only human-approved records transition to published status; AI-generated drafts never auto-publish.",
  },
];

export default function AboutPage() {
  return (
    <div>
      <PageMasthead
        crumbs={[{ label: "Home", href: "/" }, { label: "About & Methodology" }]}
        index="X"
        eyebrow="The colophon · Method & governance"
        title="About GOA: BEYOND THE MONUMENTS"
        description="Built to encourage curiosity, critical thinking, cultural appreciation, and long-term heritage preservation across Goa — without inventing the parts we cannot verify."
        meta={["07 core principles", "Human editorial sign-off", "Open knowledge gaps"]}
      />
      <div className="bg-ivory py-14">
        <Container className="flex flex-col gap-14">
          <section className="grid gap-8 lg:grid-cols-12">
          <div className="border border-hairline bg-paper p-8 lg:col-span-6">
            <h2 className="font-serif text-2xl font-semibold text-ink">
              Seven Core Principles
            </h2>
            <ol className="mt-5 flex flex-col gap-3">
              {DESIGN_PRINCIPLES.map((principle, idx) => (
                <li
                  key={principle}
                  className="flex items-baseline gap-3 border-b border-hairline pb-3 text-sm text-ink-muted last:border-b-0"
                >
                  <span className="font-mono text-xs text-terracotta">0{idx + 1}</span>
                  <span>{principle}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="border border-hairline bg-paper p-8 lg:col-span-6">
            <h2 className="font-serif text-2xl font-semibold text-ink">
              Editorial Verification Workflow
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              No monument history, archival photograph, or interpretation goes live without
              traceable review.
            </p>
            <div className="mt-5 flex flex-col gap-4">
              {WORKFLOW_STATES.map((item) => (
                <div key={item.step} className="border-l-2 border-forest pl-4">
                  <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-forest">
                    {item.step}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-muted">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </Container>
      </div>
    </div>
  );
}
