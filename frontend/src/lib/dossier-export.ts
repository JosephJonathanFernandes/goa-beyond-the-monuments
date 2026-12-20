import {
  BASELINE_MONUMENTS,
  CURATED_CLAIMS,
  CURATED_PERSPECTIVES,
  CURATED_SOURCES,
  HISTORICAL_ERAS,
  type BaselineMonument,
  type VerificationStatus,
} from "@/lib/heritage-data";
import { SITE_NAME, absoluteUrl } from "@/lib/site";
import { MONUMENT_PHOTOS, photoUrl } from "@/lib/photos";

const VERIFICATION_LABEL: Record<VerificationStatus, string> = {
  verified: "Verified baseline",
  scholarly_interpretation: "Scholarly interpretation",
  oral_tradition: "Oral tradition",
  evidence_gap: "Evidence gap",
  placeholder_pending: "Citation pending",
};

/** Sources cited anywhere in a dossier's claims. */
export function referencedSources(monument: BaselineMonument) {
  const codes = new Set(monument.claims.flatMap((claim) => claim.sourceCodes));
  return CURATED_SOURCES.filter((source) => codes.has(source.sourceCode));
}

/** Fields used by the comparison table, Markdown export, and CSV export. */
export const COMPARISON_FIELDS: Array<{
  label: string;
  get: (monument: BaselineMonument) => string;
}> = [
  { label: "Plate", get: (m) => m.plateNumber },
  { label: "Category", get: (m) => m.category },
  { label: "Era", get: (m) => m.eraTag },
  { label: "Period", get: (m) => m.periodLabel },
  { label: "Region / Taluka", get: (m) => `${m.region} · ${m.taluka}` },
  { label: "Architectural style", get: (m) => m.architecturalStyle },
  { label: "Primary materials", get: (m) => m.primaryMaterials.join(" · ") },
  { label: "Conservation", get: (m) => m.conservationStatus },
  { label: "Claims recorded", get: (m) => String(m.claims.length) },
  { label: "Sources referenced", get: (m) => String(referencedSources(m).length) },
  { label: "Events recorded", get: (m) => String(m.events.length) },
  { label: "Coordinates", get: (m) => m.coordinatesLabel },
  { label: "Research gaps", get: (m) => m.knownResearchGaps },
];

function markdownEscape(value: string): string {
  return value.replace(/\|/g, "\\|").replace(/\r?\n/g, " ").trim();
}

function csvCell(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

/** Full dossier as a portable, citation-friendly Markdown document. */
export function dossierToMarkdown(monument: BaselineMonument): string {
  const url = absoluteUrl(`/monuments/${monument.slug}`);
  const sources = referencedSources(monument);
  const lines: string[] = [];

  lines.push(`# ${monument.name}`, "");
  lines.push(
    `**${monument.plateNumber}** · ${monument.category} · ${monument.taluka} Taluka · ${monument.region}`
  );
  lines.push(`**Period:** ${monument.periodLabel}`);
  lines.push(`**Style:** ${monument.architecturalStyle}`);
  lines.push(`**Evidence status:** ${VERIFICATION_LABEL[monument.verificationStatus]}`);
  lines.push(`**Coordinates:** ${monument.coordinatesLabel}`);
  lines.push(`**Canonical URL:** ${url}`, "");
  const credit = MONUMENT_PHOTOS[monument.slug];
  if (credit) {
    lines.push(
      `**Photograph:** ${credit.caption} — Photo by ${credit.author}, ${credit.license} (${credit.licenseUrl}), via Wikimedia Commons: ${credit.sourceUrl}`,
      ""
    );
  }
  lines.push(monument.summary, "");

  const prose: Array<[string, string]> = [
    ["Historical Context", monument.historicalContext],
    ["Cultural Significance", monument.culturalSignificance],
    ["Religious & Social Context", monument.religiousSocialContext],
    ["Historical Transformations", monument.historicalTransformations],
  ];
  for (const [heading, body] of prose) {
    lines.push(`## ${heading}`, "", body, "");
  }

  lines.push("## Conservation & Legal Protection", "", monument.conservationStatus, "");
  lines.push(`*${monument.citationStatus}*`, "");

  if (monument.events.length > 0) {
    lines.push("## Historical Timeline", "");
    for (const event of monument.events) {
      lines.push(
        `- **${markdownEscape(event.yearLabel)}** (${event.precision}) — ${markdownEscape(
          event.title
        )}: ${markdownEscape(event.description)}`
      );
    }
    lines.push("");
  }

  if (monument.architecturalElements.length > 0) {
    lines.push("## Architectural Elements", "");
    for (const element of monument.architecturalElements) {
      lines.push(
        `- **${markdownEscape(element.elementName)}** (${markdownEscape(
          element.style
        )}) — ${markdownEscape(element.description)}`
      );
    }
    lines.push("");
  }

  if (monument.claims.length > 0) {
    lines.push("## Evidence & Claim Provenance", "");
    for (const claim of monument.claims) {
      lines.push(`### ${claim.claimIdentifier} — ${claim.evidenceCategory}`, "");
      lines.push(
        `**Status:** ${VERIFICATION_LABEL[claim.verificationStatus]}`
      );
      lines.push("", claim.claimText, "");
      lines.push(`> ${claim.epistemicNote}`, "");
      if (claim.sourceCodes.length > 0) {
        lines.push(`Sources: ${claim.sourceCodes.join(", ")}`, "");
      }
    }
  }

  lines.push("## Known Research Gaps", "", monument.knownResearchGaps, "");

  if (monument.relatedMonuments.length > 0) {
    lines.push("## Connected Heritage Sites", "");
    for (const relation of monument.relatedMonuments) {
      lines.push(
        `- **${relation.relatedName}** (${relation.relationshipType}) — ${relation.description}`
      );
    }
    lines.push("");
  }

  if (sources.length > 0) {
    lines.push("## Sources", "");
    for (const source of sources) {
      lines.push(
        `- **${source.sourceCode}** — ${source.authorOrInstitution}. *${source.title}*. ${source.publicationDate}. ${source.archiveCollection}. ${source.urlOrArchiveRef}`
      );
    }
    lines.push("");
  }

  lines.push("---", "");
  lines.push(
    `Exported from *${SITE_NAME}* — ${url}. Evidence before eloquence.`
  );

  return `${lines.join("\n")}\n`;
}

/** Machine-readable dossier export for research pipelines. */
export function dossierToJson(monument: BaselineMonument): string {
  const credit = MONUMENT_PHOTOS[monument.slug];
  const payload = {
    site: SITE_NAME,
    canonicalUrl: absoluteUrl(`/monuments/${monument.slug}`),
    evidenceStatus: VERIFICATION_LABEL[monument.verificationStatus],
    monument,
    sources: referencedSources(monument),
    photo: credit
      ? {
          url: photoUrl(credit, 1400),
          author: credit.author,
          license: credit.license,
          licenseUrl: credit.licenseUrl,
          sourceUrl: credit.sourceUrl,
          caption: credit.caption,
        }
      : null,
  };
  return `${JSON.stringify(payload, null, 2)}\n`;
}

/** Comparison table as a Markdown table. */
export function comparisonToMarkdown(monuments: BaselineMonument[]): string {
  const header = ["Field", ...monuments.map((m) => m.name)];
  const lines = [
    `| ${header.map(markdownEscape).join(" | ")} |`,
    `| ${header.map(() => "---").join(" | ")} |`,
  ];
  for (const field of COMPARISON_FIELDS) {
    const cells = [field.label, ...monuments.map((m) => field.get(m))];
    lines.push(`| ${cells.map(markdownEscape).join(" | ")} |`);
  }
  return `${lines.join("\n")}\n`;
}

/** Comparison table as CSV (one column per dossier). */
export function comparisonToCsv(monuments: BaselineMonument[]): string {
  const header = ["Field", ...monuments.map((m) => m.name)];
  const rows = [header, ...COMPARISON_FIELDS.map((field) => [field.label, ...monuments.map((m) => field.get(m))])];
  return `${rows.map((row) => row.map(csvCell).join(",")).join("\n")}\n`;
}

/** The entire curated dataset as one structured JSON document. */
export function datasetToJson(): string {
  const payload = {
    site: SITE_NAME,
    canonicalUrl: absoluteUrl("/"),
    monuments: BASELINE_MONUMENTS,
    claims: CURATED_CLAIMS,
    sources: CURATED_SOURCES,
    eras: HISTORICAL_ERAS,
    liberation: {
      url: absoluteUrl("/liberation"),
      claims: CURATED_CLAIMS.filter(
        (claim) => claim.claimIdentifier.startsWith("LIB-") || claim.claimIdentifier.startsWith("GAP-LIB-")
      ),
      perspective: CURATED_PERSPECTIVES.filter((item) => item.slug === "goa-liberation-struggle"),
    },
  };
  return `${JSON.stringify(payload, null, 2)}\n`;
}

/** One-row-per-monument summary CSV for spreadsheets and analysis tools. */
export function monumentsToCsv(): string {
  const header = [
    "slug",
    "name",
    "plate",
    "category",
    "taluka",
    "region",
    "era",
    "period",
    "style",
    "materials",
    "latitude",
    "longitude",
    "verification",
    "claims",
    "sources",
    "events",
    "canonicalUrl",
  ];
  const rows = BASELINE_MONUMENTS.map((m) => [
    m.slug,
    m.name,
    m.plateNumber,
    m.category,
    m.taluka,
    m.region,
    m.eraTag,
    m.periodLabel,
    m.architecturalStyle,
    m.primaryMaterials.join(" · "),
    String(m.latitude),
    String(m.longitude),
    VERIFICATION_LABEL[m.verificationStatus],
    String(m.claims.length),
    String(referencedSources(m).length),
    String(m.events.length),
    absoluteUrl(`/monuments/${m.slug}`),
  ]);
  return `${[header, ...rows].map((row) => row.map(csvCell).join(",")).join("\n")}\n`;
}
