import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Braces, FileSpreadsheet, Database } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs, breadcrumbJsonLd } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { PageMasthead } from "@/components/ui/PageMasthead";
import { SITE_NAME, absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Open Data API",
  description:
    "The complete curated Goa heritage dataset as structured JSON and CSV — monuments, claims registry, sources, and eras. No key required.",
  alternates: { canonical: "/api" },
};

const crumbs = [
  { label: "Home", href: "/" },
  { label: "Open Data API" },
];

const ENDPOINTS = [
  {
    method: "GET",
    path: "/api/monuments",
    description:
      "List monuments with summary fields and counts. Filters: ?q=, ?category=, ?taluka=, ?era=, ?material=, ?status=. Sort with ?sort=plate|name|period|claims; paginate with ?page=&perPage= (1–50).",
    icon: Braces,
  },
  {
    method: "GET",
    path: "/api/monuments/{slug}",
    description:
      "One full dossier record — fields, timeline, claims, architectural elements, and resolved sources. Unknown slugs return a 404 with the available list.",
    icon: Braces,
  },
  {
    method: "GET",
    path: "/api/dataset",
    description:
      "The entire curated dataset in one document: monuments, claims registry, sources, and eras.",
    icon: Database,
  },
  {
    method: "GET",
    path: "/api/monuments.csv",
    description:
      "One row per monument for spreadsheets and analysis tools: coordinates, verification status, and counts.",
    icon: FileSpreadsheet,
  },
  {
    method: "GET",
    path: "/api/claims",
    description:
      "The claims registry with permalink URLs to each claim's dossier anchor. Filters: ?status=, ?category=, ?monument=, ?relation=, ?q=.",
    icon: Braces,
  },
  {
    method: "GET",
    path: "/api/sources",
    description:
      "Curated sources, each annotated with the claims and monuments that cite it.",
    icon: Database,
  },
  {
    method: "GET",
    path: "/api/materials",
    description:
      "Materials index: every recorded primary material with the dossiers that use it.",
    icon: FileSpreadsheet,
  },
  {
    method: "GET",
    path: "/api/graph?layer=related",
    description:
      "The evidence network as data — nodes (placed by real coordinates) and edges by layer: related, sources, or era. Add ?focus=<slug> for one node's direct edges only.",
    icon: Braces,
  },
] as const;

const DATASET_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "DataCatalog",
  name: `${SITE_NAME} — Open Heritage Dataset`,
  description:
    "Curated, evidence-labelled records for Goa's monuments: dossier fields, claim provenance, sources, and eras.",
  url: absoluteUrl("/api"),
  dataset: {
    "@type": "Dataset",
    name: "GOA: BEYOND THE MONUMENTS curated dataset",
    description:
      "Monuments, claims registry with verification status and source relations, curated sources, and historical eras.",
    url: absoluteUrl("/api/dataset"),
    distribution: [
      {
        "@type": "DataDownload",
        encodingFormat: "application/json",
        contentUrl: absoluteUrl("/api/dataset"),
      },
      {
        "@type": "DataDownload",
        encodingFormat: "text/csv",
        contentUrl: absoluteUrl("/api/monuments.csv"),
      },
    ],
  },
};

export default function ApiPage() {
  return (
    <div>
      <JsonLd data={DATASET_JSON_LD} />
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <PageMasthead
        index="X"
        eyebrow="Open data · For researchers & builders"
        title="The Heritage Data API"
        description="Everything this atlas publishes, as structured data — the same curated records behind every page, with no key, no tracking, and cache-friendly responses. Build on it, cite it, remix it."
        meta={["JSON + CSV", "CORS enabled", "No API key"]}
      />
      <div className="bg-ivory py-14">
        <Container className="flex flex-col gap-12">
          <Breadcrumbs items={crumbs} />

          <section aria-labelledby="api-endpoints-title" className="flex flex-col gap-5">
            <h2 id="api-endpoints-title" className="font-serif text-3xl font-semibold text-ink">
              Endpoints
            </h2>
            <div className="grid gap-5 md:grid-cols-2">
              {ENDPOINTS.map((endpoint) => {
                const Icon = endpoint.icon;
                const tryPath = endpoint.path.replace("{slug}", "fort-aguada");
                return (
                  <article
                    key={endpoint.path}
                    className="flex flex-col justify-between gap-4 border border-hairline bg-paper p-6"
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="bg-forest px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-paper">
                          {endpoint.method}
                        </span>
                        <code className="font-mono text-sm font-semibold text-terracotta">
                          {endpoint.path}
                        </code>
                      </div>
                      <p className="text-sm leading-relaxed text-ink-muted">
                        {endpoint.description}
                      </p>
                    </div>
                    <Link
                      href={tryPath}
                      className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-forest hover:text-terracotta hover:underline"
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      Try it live
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </Link>
                  </article>
                );
              })}
            </div>
          </section>

          <section aria-labelledby="api-example-title" className="flex flex-col gap-5">
            <h2 id="api-example-title" className="font-serif text-3xl font-semibold text-ink">
              Examples
            </h2>
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="border border-hairline bg-forest-deep p-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-gold">
                  List every fort
                </p>
                <pre className="mt-3 overflow-x-auto font-mono text-xs leading-relaxed text-shell/85">
{`curl "${absoluteUrl("/api/monuments?category=Fort")}"`}
                </pre>
              </div>
              <div className="border border-hairline bg-forest-deep p-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-gold">
                  One full dossier
                </p>
                <pre className="mt-3 overflow-x-auto font-mono text-xs leading-relaxed text-shell/85">
{`curl "${absoluteUrl("/api/monuments/fort-aguada")}"`}
                </pre>
              </div>
            </div>
            <p className="max-w-3xl text-sm leading-relaxed text-ink-muted">
              Responses carry permissive CORS headers and one-hour browser
              caching (longer at the edge), plus a strong ETag and
              <code className="font-mono"> X-Data-Version</code> /
              <code className="font-mono"> X-Record-Count</code> headers so
              caches revalidate cheaply and only change when the curated
              record does. The same record set is also available as an{" "}
              <a href="/feed.xml" className="text-forest underline hover:text-terracotta">
                RSS feed
              </a>
              {" "}for readers and aggregators. When you republish a record, link
              its canonical dossier URL — each payload includes it — so readers
              can always trace a claim back to its evidence. Records are the
              same curated fields this site renders; nothing is inferred or
              embellished for the API.
            </p>
          </section>

          <section aria-labelledby="api-same-title" className="border border-hairline bg-paper p-6 sm:p-8">
            <h2 id="api-same-title" className="font-serif text-2xl font-semibold text-ink">
              One record, every surface
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink-muted">
              The website, the downloadable dossiers, the comparison tables,
              and these endpoints all read from a single curated dataset —
              which is why a correction in the archive appears everywhere at
              once. Prefer files? The{" "}
              <Link href="/sources" className="text-forest underline hover:text-terracotta">
                Sources page
              </Link>{" "}
              offers the same dataset as downloads, alongside the bibliography
              export.
            </p>
          </section>
        </Container>
      </div>
    </div>
  );
}
