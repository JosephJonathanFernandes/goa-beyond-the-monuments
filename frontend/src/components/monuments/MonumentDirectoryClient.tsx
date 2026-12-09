"use client";

import Link from "next/link";
import { ArrowRight, MapPin, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import { BASELINE_MONUMENTS } from "@/lib/heritage-data";

const CATEGORIES = [
  "All",
  "Temple",
  "Church",
  "Fort",
  "Mosque",
  "Archaeological Site",
] as const;

const TALUKAS = ["All", "Tiswadi", "Bardez", "Salcete", "Sanguem", "Ponda"] as const;

export function MonumentDirectoryClient() {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedTaluka, setSelectedTaluka] = useState<string>("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BASELINE_MONUMENTS.filter((item) => {
      const matchesCategory =
        selectedCategory === "All" || item.category === selectedCategory;
      const matchesTaluka =
        selectedTaluka === "All" || item.taluka === selectedTaluka;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.region.toLowerCase().includes(q) ||
        item.taluka.toLowerCase().includes(q) ||
        item.periodLabel.toLowerCase().includes(q) ||
        item.architecturalStyle.toLowerCase().includes(q);
      return matchesCategory && matchesTaluka && matchesQuery;
    });
  }, [query, selectedCategory, selectedTaluka]);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4 border border-hairline bg-paper p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <label htmlFor="monument-search" className="sr-only">
              Search monuments by name, region, period, or style
            </label>
            <input
              id="monument-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by monument, taluka, period, or material..."
              className="w-full border border-hairline bg-ivory py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-ink-muted"
            />
          </div>

          <select
            aria-label="Filter by taluka"
            value={selectedTaluka}
            onChange={(e) => setSelectedTaluka(e.target.value)}
            className="border border-hairline bg-ivory px-3 py-2.5 text-sm text-ink sm:w-48"
          >
            {TALUKAS.map((t) => (
              <option key={t} value={t}>
                Taluka: {t}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`border px-3 py-2 font-mono text-xs uppercase tracking-[0.12em] transition-colors ${
                  active
                    ? "border-forest bg-forest text-paper"
                    : "border-hairline bg-ivory text-ink-muted hover:border-forest hover:text-ink"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="border border-hairline bg-paper p-10 text-center">
          <p className="font-serif text-xl text-ink">
            No curated monuments match &ldquo;{query}&rdquo;.
          </p>
          <p className="mt-2 text-sm text-ink-muted">
            Submit new monument records for human editorial verification via the Editorial CMS.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filtered.map((monument) => (
            <article
              key={monument.slug}
              className="flex flex-col justify-between gap-4 border border-hairline bg-paper p-6 transition-colors hover:border-forest/50"
            >
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs uppercase tracking-[0.14em] text-terracotta">
                    {monument.plateNumber} • {monument.category}
                  </span>
                  <EvidenceBadge status={monument.verificationStatus} />
                </div>
                <h2 className="font-serif text-2xl font-semibold text-ink">
                  <Link
                    href={`/monuments/${monument.slug}`}
                    className="hover:text-terracotta hover:underline"
                  >
                    {monument.name}
                  </Link>
                </h2>
                <p className="font-mono text-xs text-forest">
                  {monument.region} • {monument.periodLabel}
                </p>
                <p className="text-sm leading-relaxed text-ink-muted">{monument.summary}</p>
              </div>

              <div className="flex flex-col gap-3 border-t border-hairline pt-4">
                <p className="text-xs text-ink">
                  <strong className="font-mono uppercase tracking-wider text-forest">
                    Conservation:{" "}
                  </strong>
                  {monument.conservationStatus}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Link
                    href={`/explore?site=${monument.slug}`}
                    className="inline-flex items-center gap-1 font-mono text-xs text-forest hover:underline"
                  >
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    Map
                  </Link>
                  <Link
                    href={`/monuments/${monument.slug}`}
                    className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.12em] text-terracotta hover:underline"
                  >
                    Open Dossier
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
