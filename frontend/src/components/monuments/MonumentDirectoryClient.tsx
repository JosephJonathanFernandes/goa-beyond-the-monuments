"use client";

/* eslint-disable react-hooks/set-state-in-effect -- Shareable directory state is read from the URL after mount so /monuments stays statically prerendered (see "Deep links" in the README). */

import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  MapPin,
  RotateCcw,
  Search,
  Shuffle,
  Sparkles,
  Scale,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import { BookmarkButton } from "@/components/monuments/BookmarkButton";
import { copyText, downloadTextFile } from "@/lib/clipboard";
import { useLibrary } from "@/lib/library";
import { MONUMENT_PHOTOS, photoUrl } from "@/lib/photos";
import {
  COMPARISON_FIELDS,
  comparisonToCsv,
  comparisonToMarkdown,
} from "@/lib/dossier-export";
import { BASELINE_MONUMENTS, type BaselineMonument } from "@/lib/heritage-data";

const CATEGORIES = [
  "All",
  "Temple",
  "Church",
  "Fort",
  "Mosque",
  "Archaeological Site",
] as const;

const TALUKAS = ["All", "Tiswadi", "Bardez", "Salcete", "Sanguem", "Ponda"] as const;

const SORTS = [
  { value: "plate", label: "Sort: Plate order" },
  { value: "name", label: "Sort: Name (A–Z)" },
  { value: "period", label: "Sort: Period" },
] as const;

type SortKey = (typeof SORTS)[number]["value"];

const MAX_COMPARE = 3;

function sortMonuments(items: BaselineMonument[], sort: SortKey) {
  const next = [...items];
  if (sort === "name") {
    next.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sort === "period") {
    next.sort((a, b) => a.periodLabel.localeCompare(b.periodLabel));
  } else {
    next.sort((a, b) => a.plateNumber.localeCompare(b.plateNumber));
  }
  return next;
}

export function MonumentDirectoryClient() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedTaluka, setSelectedTaluka] = useState<string>("All");
  const [sort, setSort] = useState<SortKey>("plate");
  const [compare, setCompare] = useState<string[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [exported, setExported] = useState<"copy" | "csv" | null>(null);
  const [savedOnly, setSavedOnly] = useState(false);
  const library = useLibrary();
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Read shareable state from the URL after mount so the page stays static.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q") ?? "";
    const category = params.get("category");
    const taluka = params.get("taluka");
    const sortParam = params.get("sort");
    const compareParam = params.get("compare");
    const savedParam = params.get("saved");

    if (q) setQuery(q);
    if (category && CATEGORIES.includes(category as (typeof CATEGORIES)[number])) {
      setSelectedCategory(category);
    }
    if (taluka && TALUKAS.includes(taluka as (typeof TALUKAS)[number])) {
      setSelectedTaluka(taluka);
    }
    if (sortParam && SORTS.some((option) => option.value === sortParam)) {
      setSort(sortParam as SortKey);
    }
    if (savedParam === "1") {
      setSavedOnly(true);
    }
    if (compareParam) {
      const valid = compareParam
        .split(",")
        .map((slug) => slug.trim())
        .filter((slug) => BASELINE_MONUMENTS.some((m) => m.slug === slug))
        .slice(0, MAX_COMPARE);
      if (valid.length > 0) {
        setCompare(valid);
        if (valid.length >= 2) setDialogOpen(true);
      }
    }
    setReady(true);
  }, []);

  // Reflect the current filters back into the URL so they can be shared.
  useEffect(() => {
    if (!ready) return;
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (selectedCategory !== "All") params.set("category", selectedCategory);
    if (selectedTaluka !== "All") params.set("taluka", selectedTaluka);
    if (sort !== "plate") params.set("sort", sort);
    if (savedOnly) params.set("saved", "1");
    if (compare.length > 0) params.set("compare", compare.join(","));

    const search = params.toString();
    const nextUrl = `${window.location.pathname}${search ? `?${search}` : ""}`;
    if (nextUrl !== `${window.location.pathname}${window.location.search}`) {
      window.history.replaceState(null, "", nextUrl);
    }
  }, [ready, query, selectedCategory, selectedTaluka, sort, savedOnly, compare]);

  // Drive the native dialog's modal state.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (dialogOpen && !dialog.open) {
      dialog.showModal();
    } else if (!dialogOpen && dialog.open) {
      dialog.close();
    }
  }, [dialogOpen]);

  // Clear the export confirmation after a moment.
  useEffect(() => {
    if (!exported) return;
    const timer = window.setTimeout(() => setExported(null), 2400);
    return () => window.clearTimeout(timer);
  }, [exported]);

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
      const matchesSaved = !savedOnly || library.bookmarks.includes(item.slug);
      return matchesCategory && matchesTaluka && matchesQuery && matchesSaved;
    });
  }, [query, selectedCategory, selectedTaluka, savedOnly, library.bookmarks]);

  const ordered = useMemo(
    () => sortMonuments(filtered, sort),
    [filtered, sort]
  );

  const comparedMonuments = useMemo(
    () =>
      compare
        .map((slug) => BASELINE_MONUMENTS.find((m) => m.slug === slug))
        .filter((m): m is BaselineMonument => Boolean(m)),
    [compare]
  );

  function openRandomDossier() {
    const pool = ordered.length > 1 ? ordered : BASELINE_MONUMENTS;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) router.push(`/monuments/${pick.slug}`);
  }

  function toggleCompare(slug: string) {
    setCompare((current) => {
      if (current.includes(slug)) {
        return current.filter((s) => s !== slug);
      }
      if (current.length >= MAX_COMPARE) return current;
      return [...current, slug];
    });
  }

  function clearCompare() {
    setCompare([]);
    setDialogOpen(false);
  }

  function resetFilters() {
    setQuery("");
    setSelectedCategory("All");
    setSelectedTaluka("All");
    setSavedOnly(false);
  }

  function removeCompare(slug: string) {
    setCompare((current) => current.filter((s) => s !== slug));
  }

  async function copyComparison() {
    const copied = await copyText(comparisonToMarkdown(comparedMonuments));
    if (copied) {
      setExported("copy");
    } else {
      window.prompt(
        "Copy this comparison:",
        comparisonToMarkdown(comparedMonuments)
      );
    }
  }

  function downloadComparison() {
    downloadTextFile(
      "goa-heritage-comparison.csv",
      comparisonToCsv(comparedMonuments),
      "text/csv"
    );
    setExported("csv");
  }

  const atCompareLimit = compare.length >= MAX_COMPARE;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4 border border-hairline bg-paper p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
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
            className="border border-hairline bg-ivory px-3 py-2.5 text-sm text-ink lg:w-44"
          >
            {TALUKAS.map((t) => (
              <option key={t} value={t}>
                Taluka: {t}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort monuments"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="border border-hairline bg-ivory px-3 py-2.5 text-sm text-ink lg:w-48"
          >
            {SORTS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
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
                aria-pressed={active}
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
          <button
            type="button"
            onClick={() => setSavedOnly((prev) => !prev)}
            aria-pressed={savedOnly}
            className={`border px-3 py-2 font-mono text-xs uppercase tracking-[0.12em] transition-colors ${
              savedOnly
                ? "border-terracotta bg-terracotta text-paper"
                : "border-hairline bg-ivory text-ink-muted hover:border-terracotta hover:text-terracotta"
            }`}
          >
            Saved only · {library.bookmarks.length}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4">
          <p
            className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted"
            aria-live="polite"
          >
            {ordered.length} of {BASELINE_MONUMENTS.length} dossiers
            {query.trim() ? ` · “${query.trim()}”` : ""}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={clearCompare}
              disabled={compare.length === 0}
              className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted transition-colors hover:text-terracotta disabled:cursor-not-allowed disabled:opacity-40"
            >
              Clear comparison
            </button>
            <button
              type="button"
              onClick={openRandomDossier}
              className="group inline-flex items-center gap-2 border border-terracotta/40 bg-terracotta/5 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-terracotta transition-colors hover:bg-terracotta hover:text-paper"
            >
              <Shuffle
                className="h-3.5 w-3.5 transition-transform group-hover:rotate-180"
                aria-hidden="true"
              />
              Open a random dossier
            </button>
          </div>
        </div>
      </div>

      {ordered.length === 0 ? (
        <div className="border border-hairline bg-paper p-10 text-center">
          <p className="font-serif text-xl text-ink">
            {query.trim()
              ? `No curated monuments match “${query.trim()}”.`
              : savedOnly
                ? "No saved dossiers match the current filters."
                : "No curated monuments match the current filters."}
          </p>
          <p className="mt-2 text-sm text-ink-muted">
            {savedOnly && library.bookmarks.length === 0
              ? "Use the Save button on any dossier card to build your library."
              : "Reset the filters or submit new monument records for human editorial verification via the Editorial CMS."}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex items-center gap-1.5 border border-forest/30 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-forest transition-colors hover:bg-forest hover:text-paper"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {ordered.map((monument) => {
            const selected = compare.includes(monument.slug);
            const disabled = !selected && atCompareLimit;
            return (
              <article
                key={monument.slug}
                className={`flex flex-col overflow-hidden border bg-paper transition-colors ${
                  selected
                    ? "border-terracotta ring-1 ring-terracotta/25"
                    : "border-hairline hover:border-forest/50"
                }`}
              >
                {MONUMENT_PHOTOS[monument.slug] ? (
                  <Link href={`/monuments/${monument.slug}`} className="relative block aspect-[16/8] w-full overflow-hidden bg-linen" aria-label={`${monument.name} — ${MONUMENT_PHOTOS[monument.slug].caption}`}>
                    <Image
                      src={photoUrl(MONUMENT_PHOTOS[monument.slug], 900)}
                      alt={MONUMENT_PHOTOS[monument.slug].caption}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-500 hover:scale-[1.03]"
                      unoptimized
                    />
                    <span className="absolute bottom-2 right-2 bg-forest-deep/85 px-2 py-1 font-mono text-[8px] uppercase tracking-[0.1em] text-shell/85">
                      Photo: {MONUMENT_PHOTOS[monument.slug].author} · {MONUMENT_PHOTOS[monument.slug].license}
                    </span>
                  </Link>
                ) : null}
                <div className="flex flex-1 flex-col justify-between gap-4 p-6">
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
                  <p className="text-sm leading-relaxed text-ink-muted">
                    {monument.summary}
                  </p>
                </div>

                <div className="flex flex-col gap-3 border-t border-hairline pt-4">
                  <p className="text-xs text-ink">
                    <strong className="font-mono uppercase tracking-wider text-forest">
                      Conservation:{" "}
                    </strong>
                    {monument.conservationStatus}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-4">
                      <Link
                        href={`/explore?site=${monument.slug}`}
                        className="inline-flex items-center gap-1 font-mono text-xs text-forest hover:underline"
                      >
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        Map
                      </Link>
                      <button
                        type="button"
                        onClick={() => toggleCompare(monument.slug)}
                        aria-pressed={selected}
                        disabled={disabled}
                        title={
                          disabled
                            ? `Up to ${MAX_COMPARE} dossiers can be compared`
                            : undefined
                        }
                        className={`inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.1em] transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                          selected
                            ? "text-terracotta"
                            : "text-forest hover:text-terracotta"
                        }`}
                      >
                        {selected ? (
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {selected ? "Selected" : "Compare"}
                      </button>
                      <BookmarkButton slug={monument.slug} name={monument.name} compact />
                    </div>
                    <Link
                      href={`/monuments/${monument.slug}`}
                      className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.12em] text-terracotta hover:underline"
                    >
                      Open Dossier
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Compare tray */}
      {compare.length > 0 ? (
        <div
          className="fixed inset-x-3 bottom-[4.75rem] z-40 border border-gold/40 bg-forest-deep/95 p-3 text-shell shadow-2xl backdrop-blur sm:left-1/2 sm:right-auto sm:w-[min(720px,calc(100vw-2rem))] sm:-translate-x-1/2 md:bottom-3"
          role="region"
          aria-label="Dossier comparison tray"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2" aria-live="polite">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-gold">
                Comparing {compare.length}/{MAX_COMPARE}
              </span>
              {comparedMonuments.map((monument) => (
                <span
                  key={monument.slug}
                  className="inline-flex items-center gap-1.5 border border-paper/20 px-2 py-1 font-mono text-[10px] text-shell/80"
                >
                  {monument.name}
                  <button
                    type="button"
                    onClick={() => removeCompare(monument.slug)}
                    aria-label={`Remove ${monument.name} from comparison`}
                    className="text-shell/50 transition-colors hover:text-terracotta"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={clearCompare}
                className="font-mono text-[10px] uppercase tracking-[0.14em] text-shell/60 transition-colors hover:text-paper"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => setDialogOpen(true)}
                disabled={compare.length < 2}
                className="inline-flex items-center gap-2 bg-brass px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-forest-void transition-colors hover:bg-gold disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                {compare.length < 2 ? "Select one more" : "Compare dossiers"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Comparison dialog */}
      <dialog
        ref={dialogRef}
        aria-labelledby="compare-dialog-title"
        onClose={() => setDialogOpen(false)}
        onClick={(event) => {
          if (event.target === dialogRef.current) setDialogOpen(false);
        }}
        className="w-[min(1100px,calc(100vw-1.5rem))] max-h-[88vh] overflow-hidden border border-gold/40 bg-paper p-0 text-ink backdrop:bg-forest-void/70 backdrop:backdrop-blur-sm"
      >
        <div className="flex max-h-[88vh] flex-col">
          <div className="flex items-start justify-between gap-4 border-b border-hairline bg-forest-deep p-5 text-shell sm:p-6">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold">
                Side-by-side reading
              </p>
              <h2
                id="compare-dialog-title"
                className="mt-1 font-serif text-2xl font-semibold text-paper sm:text-3xl"
              >
                Compare dossiers
              </h2>
              <p className="mt-1 text-xs text-shell/65">
                Evidence fields placed side by side. Nothing is inferred that the
                records do not state.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDialogOpen(false)}
              className="shrink-0 border border-paper/20 p-2 text-shell/70 transition-colors hover:border-gold hover:text-gold"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">Close comparison</span>
            </button>
          </div>

          <div className="overflow-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr>
                  <th
                    scope="col"
                    className="sticky left-0 z-10 min-w-[9rem] border-b border-hairline bg-linen p-3 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted"
                  >
                    Field
                  </th>
                  {comparedMonuments.map((monument) => (
                    <th
                      key={monument.slug}
                      scope="col"
                      className="min-w-[15rem] border-b border-l border-hairline bg-paper p-3 align-top"
                    >
                      <Link
                        href={`/monuments/${monument.slug}`}
                        className="font-serif text-lg font-semibold text-ink hover:text-terracotta hover:underline"
                      >
                        {monument.name}
                      </Link>
                      <div className="mt-1">
                        <EvidenceBadge status={monument.verificationStatus} />
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARISON_FIELDS.map((row, index) => (
                  <tr
                    key={row.label}
                    className={index % 2 === 0 ? "bg-paper" : "bg-ivory/60"}
                  >
                    <th
                      scope="row"
                      className="sticky left-0 z-10 border-b border-hairline bg-linen p-3 align-top font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted"
                    >
                      {row.label}
                    </th>
                    {comparedMonuments.map((monument) => (
                      <td
                        key={`${monument.slug}-${row.label}`}
                        className="border-b border-l border-hairline p-3 align-top leading-relaxed text-ink"
                      >
                        {row.get(monument)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border-t border-hairline bg-linen/60 px-5 py-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                Open any dossier for full claims and sources
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={copyComparison}
                  aria-live="polite"
                  className="inline-flex items-center gap-1.5 border border-forest/30 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-forest transition-colors hover:bg-forest hover:text-paper"
                >
                  {exported === "copy" ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {exported === "copy" ? "Copied" : "Copy table"}
                </button>
                <button
                  type="button"
                  onClick={downloadComparison}
                  aria-live="polite"
                  className="inline-flex items-center gap-1.5 border border-forest/30 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-forest transition-colors hover:bg-forest hover:text-paper"
                >
                  {exported === "csv" ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {exported === "csv" ? "Downloaded" : "Download CSV"}
                </button>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 border-t border-hairline/70 pt-3">
              {comparedMonuments.map((monument) => (
                <Link
                  key={monument.slug}
                  href={`/assistant?monument=${monument.slug}`}
                  className="inline-flex items-center gap-1.5 border border-forest/30 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-forest transition-colors hover:bg-forest hover:text-paper"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Ask about {monument.name.split(" ")[0]}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </dialog>
    </div>
  );
}
