import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Flag, ShieldAlert } from "lucide-react";
import { DossierExport } from "@/components/monuments/DossierExport";
import { LiberationDownloadButton } from "@/components/monuments/LiberationDownloadButton";
import { ListenDossier } from "@/components/monuments/ListenDossier";
import { CreditedPhoto } from "@/components/ui/CreditedPhoto";
import { LIBERATION_PHOTOS, photoUrl } from "@/lib/photos";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import { PageMasthead } from "@/components/ui/PageMasthead";
import {
  BASELINE_MONUMENTS,
  CURATED_CLAIMS,
  CURATED_SOURCES,
  type VerificationStatus,
} from "@/lib/heritage-data";
import { SITE_NAME, absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Goa Liberation & Struggle History",
  description:
    "An evidence-led account of Goan resistance from 1946, the 1955 satyagraha crossings, Operation Vijay in December 1961, and the legal and political path to statehood — with claims, sources, and uncertainties labelled.",
  alternates: { canonical: "/liberation" },
};

const crumbs = [
  { label: "Home", href: "/" },
  { label: "Liberation & Struggle" },
];

interface LiberationChapter {
  id: string;
  eyebrow: string;
  title: string;
  summary: string;
  body: string[];
  claims: string[];
  status: VerificationStatus;
}

const CHAPTERS: LiberationChapter[] = [
  {
    id: "after-1947",
    eyebrow: "1947 · Two sovereignties",
    title: "Independence, but not yet Goa",
    summary:
      "India became independent in 1947, but Portugal retained Goa, Daman and Diu and continued to present them as overseas Portuguese territory.",
    body: [
      "For thirteen years after Indian independence, Goa remained under Portuguese administration. India argued that the territories were geographically and historically part of India; Portugal rejected the claim and treated the issue as an internal and international dispute.",
      "That disagreement shaped everything that followed: diplomacy and the United Nations, restrictions on press and political organization, underground resistance, and arguments over whether liberation should come through negotiation or force.",
    ],
    claims: ["LIB-001"],
    status: "verified",
  },
  {
    id: "resistance-1946-1961",
    eyebrow: "1946–1961 · Organized resistance",
    title: "Satyagraha, print, prison, and exile politics",
    summary:
      "Goans resisted through public meetings, civil disobedience, underground networks, journalism, court cases, diaspora advocacy, and armed groups operating from India.",
    body: [
      "The struggle was never only military. Students, workers, journalists, villagers, political exiles, and families affected by arrests and surveillance sustained a broad resistance movement. Public satyagraha in the mid-1950s tested the border between Portuguese Goa and the Indian Union; participants who crossed were detained, beaten, or shot.",
      "Precise village-level participation remains harder to reconstruct than the national chronology. This atlas therefore separates widely documented events from memory and local testimony, and marks incomplete community records as an evidence gap rather than filling them with plausible detail.",
    ],
    claims: ["LIB-002", "LIB-003", "GAP-LIB-007"],
    status: "verified",
  },
  {
    id: "august-1955",
    eyebrow: "15 August 1955 · The border crossings",
    title: "15 August 1955: satyagraha at the frontier",
    summary:
      "On Indian Independence Day, satyagrahis attempted peaceful crossings into Portuguese Goa. Portuguese forces fired on participants; casualty totals differ across contemporary accounts.",
    body: [
      "The crossings were deliberate political theatre with real human cost: unarmed volunteers entered Portuguese territory to assert that Goa belonged with independent India. The response exposed the violence underpinning colonial administration and drew international attention.",
      "Because contemporary reports produced different totals, this page preserves the uncertainty instead of choosing a number for narrative neatness.",
    ],
    claims: ["LIB-003"],
    status: "verified",
  },
  {
    id: "operation-vijay-1961",
    eyebrow: "17–19 December 1961 · Operation Vijay",
    title: "December 1961: the end of Portuguese administration",
    summary:
      "Indian forces entered Goa, Daman and Diu on 17 December 1961. Portuguese resistance collapsed and surrender followed on 19 December.",
    body: [
      "Operation Vijay combined ground advances through multiple entry points with naval and air action. Portuguese forces, isolated and heavily outnumbered, surrendered after brief fighting. The Governor-General of Portuguese India signed the instrument of surrender at Vasco on 19 December, and Indian administration began.",
      "Boats, forts, roads, and frontier posts that had structured colonial control suddenly changed meaning. The atlas's fort dossiers — especially Aguada and Reis Magos, which guarded the Mandovi mouth — belong to that longer military geography, even though their present records focus primarily on architecture and conservation.",
    ],
    claims: ["LIB-004"],
    status: "verified",
  },
  {
    id: "law-and-statehood",
    eyebrow: "1961–1987 · Law and self-determination",
    title: "From military integration to statehood",
    summary:
      "Portugal formally recognized Indian sovereignty by treaty in 1974. Goans then rejected merger with Maharashtra in the 1967 Opinion Poll, and Goa became a state on 30 May 1987.",
    body: [
      "Liberation in December 1961 ended Portuguese administration; it did not by itself settle every legal or political question. Portugal's 1974 treaty later supplied formal recognition, after Portugal's own Carnation Revolution changed its government and colonial policy.",
      "Inside India, Goans next had to decide Goa's own political future. The 1967 Opinion Poll rejected merger and preserved a distinct Goan identity, paving the way — two decades later — for statehood within the Indian Union.",
    ],
    claims: ["LIB-005", "LIB-006"],
    status: "verified",
  },
];

const RELATED_SLUGS = ["fort-aguada", "reis-magos-fort", "basilica-of-bom-jesus", "se-cathedral-old-goa"] as const;

function liberationMarkdown(): string {
  const lines = [
    `# Goa Liberation & Struggle History — ${SITE_NAME}`,
    "",
    `Canonical URL: ${absoluteUrl("/liberation")}`,
    "",
    "## Chapters",
    "",
  ];
  for (const chapter of CHAPTERS) {
    lines.push(`### ${chapter.eyebrow} — ${chapter.title}`, "", chapter.summary, "");
    for (const paragraph of chapter.body) lines.push(paragraph, "");
  }
  lines.push("## Evidence claims", "");
  for (const claim of CURATED_CLAIMS.filter((item) => item.claimIdentifier.startsWith("LIB-") || item.claimIdentifier.startsWith("GAP-LIB-"))) {
    lines.push(`### ${claim.claimIdentifier} — ${claim.evidenceCategory}`, "");
    lines.push(`**Status:** ${claim.verificationStatus}`);
    lines.push("", claim.claimText, "");
    lines.push(`> ${claim.epistemicNote}`, "");
    lines.push(`Sources: ${claim.sourceLinks.map((link) => `${link.sourceCode} (${link.relation})`).join(", ")}`, "");
  }
  lines.push("## Sources", "");
  for (const source of CURATED_SOURCES.filter((item) => ["SRC-INDIA-MEA-1961", "SRC-UNSC-1961", "SRC-GAZ-1979", "SRC-GOA-ARCH", "SRC-ORAL-VILLAGE"].includes(item.sourceCode))) {
    lines.push(`- **${source.sourceCode}** — ${source.authorOrInstitution}. *${source.title}*. ${source.publicationDate}. ${source.archiveCollection}. ${source.urlOrArchiveRef}`);
  }
  lines.push("", "Evidence before eloquence.");
  return `${lines.join("\n")}\n`;
}

function liberationJson(): string {
  return `${JSON.stringify({
    site: SITE_NAME,
    canonicalUrl: absoluteUrl("/liberation"),
    chapters: CHAPTERS,
    claims: CURATED_CLAIMS.filter((item) => item.claimIdentifier.startsWith("LIB-") || item.claimIdentifier.startsWith("GAP-LIB-")),
    sources: CURATED_SOURCES.filter((item) => ["SRC-INDIA-MEA-1961", "SRC-UNSC-1961", "SRC-GAZ-1979", "SRC-GOA-ARCH", "SRC-ORAL-VILLAGE"].includes(item.sourceCode)),
    relatedMonuments: RELATED_SLUGS.map((slug) => BASELINE_MONUMENTS.find((item) => item.slug === slug)).filter(Boolean),
  }, null, 2)}\n`;
}

const CHAPTER_PHOTO: Record<string, number> = {
  "operation-vijay-1961": 0,
  "law-and-statehood": 1,
};

const ARTICLE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "Goa Liberation & Struggle History",
  description: metadata.description,
  url: absoluteUrl("/liberation"),
  image: photoUrl(LIBERATION_PHOTOS[0], 1200),
  isPartOf: { "@type": "WebSite", name: SITE_NAME, url: absoluteUrl("/") },
  about: ["Goa liberation", "Goan independence movement", "Operation Vijay", "Goa Opinion Poll", "Goa statehood"],
};

export default function LiberationPage() {
  const claims = CURATED_CLAIMS.filter(
    (item) => item.claimIdentifier.startsWith("LIB-") || item.claimIdentifier.startsWith("GAP-LIB-")
  );
  const related = RELATED_SLUGS.map((slug) => BASELINE_MONUMENTS.find((item) => item.slug === slug)).filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <div>
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd data={ARTICLE_JSON_LD} />
      <PageMasthead
        crumbs={crumbs}
        index="XII"
        eyebrow="The freedom archive · 1946–1987"
        title="Goa Liberation & Struggle History"
        description="Fourteen years of resistance, one August morning at the frontier, three December days in 1961 — and the longer legal road to recognition and statehood. Each major claim here is labelled, sourced, and open to inspection."
        meta={["1946–1961 struggle", "Operation Vijay 1961", "Statehood 1987", "Every claim labelled"]}
      >
        <div className="flex flex-wrap gap-2">
          <ListenDossier
            tone="dark"
            title="Goa Liberation and Struggle History"
            paragraphs={[
              "After Indian independence in 1947, Portugal continued to administer Goa, Daman and Diu. Goans organized resistance through satyagraha, underground politics, journalism, diaspora diplomacy, and court struggles.",
              "On 15 August 1955, satyagrahis attempting peaceful crossings into Portuguese Goa were met with violence; casualty totals differ across contemporary accounts. In December 1961, Indian forces entered Goa during Operation Vijay, and Portuguese administration ended on 19 December.",
              "Portugal formally recognized Indian sovereignty by treaty in 1974. Goans rejected merger with Maharashtra in the 1967 Opinion Poll, and Goa became a separate state on 30 May 1987.",
            ]}
          />
          <LiberationDownloadButton contents={liberationMarkdown()} />
        </div>
      </PageMasthead>

      <div className="bg-ivory py-14">
        <Container className="flex flex-col gap-16">
          <section aria-label="Liberation history chapters" className="flex flex-col gap-8">
            {CHAPTERS.map((chapter, index) => {
              const chapterClaims = chapter.claims
                .map((id) => claims.find((claim) => claim.claimIdentifier === id))
                .filter((claim): claim is NonNullable<typeof claim> => Boolean(claim));
              return (
                <article
                  key={chapter.id}
                  id={chapter.id}
                  className="scroll-mt-28 border border-hairline bg-paper p-6 sm:p-8"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
                    <span className="font-mono text-xs uppercase tracking-[0.16em] text-terracotta">
                      CHAPTER 0{index + 1} • {chapter.eyebrow}
                    </span>
                    <EvidenceBadge status={chapter.status} />
                  </div>
                  <h2 className="mt-5 font-serif text-3xl font-semibold text-ink sm:text-4xl">{chapter.title}</h2>
                  <p className="mt-3 max-w-3xl font-serif text-xl leading-relaxed text-ink">{chapter.summary}</p>
                  {CHAPTER_PHOTO[chapter.id] !== undefined ? (
                    <div className="mt-6 max-w-2xl">
                      <CreditedPhoto credit={LIBERATION_PHOTOS[CHAPTER_PHOTO[chapter.id]]} className="aspect-[16/10]" />
                    </div>
                  ) : null}
                  <details className="group mt-6 border border-hairline bg-ivory/60">
                    <summary className="flex cursor-pointer items-center justify-between gap-3 px-5 py-3.5 font-mono text-[11px] uppercase tracking-[0.14em] text-forest marker:hidden">
                      <span>Read the full account &amp; its evidence</span>
                      <span aria-hidden="true" className="transition-transform group-open:rotate-45">+</span>
                    </summary>
                    <div className="grid gap-5 border-t border-hairline p-5 lg:grid-cols-12">
                      <div className="flex flex-col gap-4 lg:col-span-7">
                        {chapter.body.map((paragraph) => (
                          <p key={paragraph} className="text-base leading-relaxed text-ink-muted">{paragraph}</p>
                        ))}
                      </div>
                      <aside className="flex flex-col gap-3 lg:col-span-5" aria-label={`Claims supporting ${chapter.title}`}>
                        <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-forest">
                          <BookOpen className="h-4 w-4 text-terracotta" aria-hidden="true" />
                          Inspect the evidence
                        </p>
                        {chapterClaims.map((claim) => (
                          <Link
                            key={claim.claimIdentifier}
                            href={`/sources?claim=${claim.claimIdentifier}`}
                            className="border border-hairline bg-ivory p-4 transition-colors hover:border-forest"
                          >
                            <span className="flex items-center justify-between gap-2">
                              <span className="font-mono text-xs font-semibold text-terracotta">{claim.claimIdentifier}</span>
                              <EvidenceBadge status={claim.verificationStatus} />
                            </span>
                            <span className="mt-2 block text-sm leading-relaxed text-ink">{claim.claimText}</span>
                            <span className="mt-2 block font-mono text-[10px] uppercase tracking-[0.1em] text-ink-muted">
                              Reviewed {claim.lastReviewedDate} · {claim.sourceLinks.length} source link(s)
                            </span>
                          </Link>
                        ))}
                      </aside>
                    </div>
                  </details>
                </article>
              );
            })}
          </section>

          <section aria-labelledby="liberation-gaps-title" className="grid gap-6 lg:grid-cols-12">
            <div className="border border-hairline bg-linen/70 p-6 lg:col-span-6">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-terracotta">
                <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                What must not be flattened
              </div>
              <h2 id="liberation-gaps-title" className="mt-3 font-serif text-3xl font-semibold text-ink">Memory, casualty counts, and colonial silence</h2>
              <p className="mt-3 text-sm leading-relaxed text-ink">
                Official victory narratives, Portuguese diplomatic records, newspapers, court files, and family memory do not always agree. This archive keeps those disagreements visible: casualty totals are source-dependent, individual village experiences remain unevenly digitized, and colonial records require critical reading rather than passive quotation.
              </p>
            </div>
            <div className="border border-hairline bg-paper p-6 lg:col-span-6">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-forest">
                <Flag className="h-4 w-4 text-terracotta" aria-hidden="true" />
                Places in the present atlas
              </div>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                The liberation changed the political meaning of Goa&apos;s forts, ports, churches, roads, and borders. These dossiers provide the architectural and conservation context for sites connected to that transformation.
              </p>
              <div className="mt-4 flex flex-col gap-3">
                {related.map((monument) => (
                  <Link
                    key={monument.slug}
                    href={`/monuments/${monument.slug}`}
                    className="group flex items-center justify-between gap-4 border border-hairline bg-ivory p-3.5 transition-colors hover:border-forest"
                  >
                    <span>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-terracotta">{monument.plateNumber} · {monument.category}</span>
                      <span className="block font-serif text-lg font-semibold text-ink group-hover:text-terracotta">{monument.name}</span>
                      <span className="block text-xs text-ink-muted">{monument.region} · {monument.periodLabel}</span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-forest transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </Link>
                ))}
              </div>
              <Link href="/timelines#era-post-1961-conservation" className="mt-4 inline-block font-mono text-[10px] uppercase tracking-[0.12em] text-forest hover:text-terracotta hover:underline">
                Continue on the historical timeline →
              </Link>
            </div>
          </section>

          <ResearchExportPanel markdown={liberationMarkdown} json={liberationJson} />
        </Container>
      </div>
    </div>
  );
}

function ResearchExportPanel({ markdown, json }: { markdown: () => string; json: () => string }) {
  return (
    <DossierExport
      title="Research export"
      description="Download the liberation account with its labelled claims and source links, or the structured record for research tools."
      files={[
        {
          label: "Markdown",
          description: "Readable chapter-by-chapter history with evidence claims.",
          filename: "goa-liberation-history.md",
          contents: markdown(),
          mime: "text/markdown",
        },
        {
          label: "JSON",
          description: "Structured chapters, claims, sources, and related dossiers.",
          filename: "goa-liberation-history.json",
          contents: json(),
          mime: "application/json",
        },
      ]}
    />
  );
}
