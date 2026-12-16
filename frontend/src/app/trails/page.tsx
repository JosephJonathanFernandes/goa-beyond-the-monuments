import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Navigation, Route as RouteIcon } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs, breadcrumbJsonLd } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { PageMasthead } from "@/components/ui/PageMasthead";
import { BASELINE_MONUMENTS, type BaselineMonument } from "@/lib/heritage-data";
import {
  formatDistance,
  googleMapsRouteUrl,
  nearestNeighbourRoute,
} from "@/lib/geo";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Field Trails",
  description:
    "Short atlas-derived routes across Goa's monuments — grouped by taluka, category, and era, ordered by straight-line distance, and ready to open in the itinerary builder.",
  alternates: { canonical: "/trails" },
};

const crumbs = [
  { label: "Home", href: "/" },
  { label: "Field Trails" },
];

interface Trail {
  id: string;
  title: string;
  basis: string;
  monuments: BaselineMonument[];
}

function groupBy<K extends string>(
  items: BaselineMonument[],
  keyOf: (m: BaselineMonument) => K
): Map<K, BaselineMonument[]> {
  const map = new Map<K, BaselineMonument[]>();
  for (const item of items) {
    const key = keyOf(item);
    const list = map.get(key) ?? [];
    list.push(item);
    map.set(key, list);
  }
  return map;
}

function buildTrails(): Trail[] {
  const trails: Trail[] = [];
  const seen = new Set<string>();
  const push = (trail: Trail) => {
    const key = trail.monuments
      .map((m) => m.slug)
      .sort()
      .join("|");
    if (trail.monuments.length < 2 || seen.has(key)) return;
    seen.add(key);
    trails.push(trail);
  };

  for (const [taluka, list] of groupBy(BASELINE_MONUMENTS, (m) => m.taluka)) {
    push({
      id: `taluka-${taluka.toLowerCase()}`,
      title: `${taluka} taluka ${list.length === 2 ? "pair" : "cluster"}`,
      basis: `Same taluka · ${taluka}`,
      monuments: list,
    });
  }
  for (const [category, list] of groupBy(BASELINE_MONUMENTS, (m) => m.category)) {
    push({
      id: `category-${category.toLowerCase().replaceAll(" ", "-")}`,
      title: `${category} monuments`,
      basis: `Same category · ${category}`,
      monuments: list,
    });
  }
  for (const [era, list] of groupBy(BASELINE_MONUMENTS, (m) => m.eraTag)) {
    push({
      id: `era-${era.toLowerCase().replaceAll(" ", "-")}`,
      title: `${era} era route`,
      basis: `Same era tag · ${era}`,
      monuments: list,
    });
  }

  return trails;
}

const TRAILS = buildTrails();

const ITEM_LIST_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Goa atlas field trails",
  itemListElement: TRAILS.map((trail, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: trail.title,
    url: absoluteUrl(`/trails#${trail.id}`),
  })),
};

export default function TrailsPage() {
  return (
    <div>
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd data={ITEM_LIST_JSON_LD} />
      <PageMasthead
        index="XI"
        eyebrow="The field atlas · Derived routes"
        title="Field Trails across Goa"
        description="Short routes the atlas derives from its own records — same taluka, same category, or same era — ordered nearest-first from the published coordinates. Transparent groupings, not invented tours: you can see exactly why each trail holds together."
        meta={[`${TRAILS.length} trails`, "Straight-line legs", "Opens in your itinerary"]}
      />
      <div className="bg-ivory py-14">
        <Container className="flex flex-col gap-10">
          <Breadcrumbs items={crumbs} />

          <div className="grid gap-6 lg:grid-cols-2">
            {TRAILS.map((trail) => {
              const first = [...trail.monuments].sort((a, b) =>
                a.plateNumber.localeCompare(b.plateNumber)
              )[0];
              const stops = nearestNeighbourRoute(trail.monuments, {
                startSlug: first?.slug,
              });
              const total = stops[stops.length - 1]?.cumulativeKm ?? 0;
              const slugs = trail.monuments.map((m) => m.slug).join(",");
              return (
                <article
                  key={trail.id}
                  id={trail.id}
                  className="flex scroll-mt-28 flex-col gap-4 border border-hairline bg-paper p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-terracotta">
                        {trail.basis}
                      </p>
                      <h2 className="mt-1 font-serif text-2xl font-semibold text-ink">
                        {trail.title}
                      </h2>
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                      {trail.monuments.length} stops · {formatDistance(total)}
                    </span>
                  </div>

                  <ol className="flex flex-col">
                    {stops.map((stop, index) => (
                      <li
                        key={stop.monument.slug}
                        className="flex flex-wrap items-baseline gap-x-3 border-t border-hairline py-2.5 first:border-t-0"
                      >
                        <span className="font-mono text-xs font-semibold text-terracotta">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <Link
                          href={`/monuments/${stop.monument.slug}`}
                          className="font-serif text-lg font-semibold text-ink hover:text-terracotta hover:underline"
                        >
                          {stop.monument.name}
                        </Link>
                        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-muted">
                          {stop.monument.plateNumber} · {stop.monument.taluka}
                          {index > 0 ? ` · leg ${formatDistance(stop.legKm)}` : " · start"}
                        </span>
                      </li>
                    ))}
                  </ol>

                  <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-hairline pt-4">
                    <Link
                      href={`/library?itinerary=${slugs}`}
                      className="inline-flex items-center gap-1.5 bg-forest px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-paper transition-colors hover:bg-forest-deep"
                    >
                      <RouteIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      Open in itinerary builder
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </Link>
                    <a
                      href={googleMapsRouteUrl(stops)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 border border-forest/30 bg-ivory px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-forest transition-colors hover:bg-forest hover:text-paper"
                    >
                      <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                      Route in Maps
                    </a>
                  </div>
                </article>
              );
            })}
          </div>

          <p className="border border-hairline bg-paper p-5 font-mono text-xs leading-relaxed text-ink-muted">
            Distances are straight-line between the published coordinates —
            a transparent overview of separation, never road distance or
            travel time. Want a different combination? The{" "}
            <Link href="/library" className="text-forest underline hover:text-terracotta">
              itinerary builder
            </Link>{" "}
            pre-selects your saved dossiers and reorders any selection.
          </p>
        </Container>
      </div>
    </div>
  );
}
