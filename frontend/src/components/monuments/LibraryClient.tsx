"use client";

import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  BookOpenCheck,
  Clock3,
  Download,
  Footprints,
  NotebookPen,
  Route as RouteIcon,
  Stamp,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import { downloadTextFile } from "@/lib/clipboard";
import { BASELINE_MONUMENTS } from "@/lib/heritage-data";
import { absoluteUrl } from "@/lib/site";
import {
  clearLibrary,
  deleteSavedTrail,
  formatViewedDate,
  setNote,
  toggleBookmark,
  toggleVisited,
  useLibrary,
} from "@/lib/library";

function bySlug(slug: string) {
  return BASELINE_MONUMENTS.find((m) => m.slug === slug);
}

export function LibraryClient() {
  const library = useLibrary();
  const [confirmClear, setConfirmClear] = useState(false);
  const [exportDone, setExportDone] = useState<"md" | "json" | null>(null);

  // Clear the export confirmation after a moment.
  useEffect(() => {
    if (!exportDone) return;
    const timer = window.setTimeout(() => setExportDone(null), 2400);
    return () => window.clearTimeout(timer);
  }, [exportDone]);

  const saved = library.bookmarks
    .map((slug) => bySlug(slug))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));
  const recent = library.recent
    .map((item) => ({ monument: bySlug(item.slug), viewedAt: item.viewedAt }))
    .filter((item): item is { monument: NonNullable<ReturnType<typeof bySlug>>; viewedAt: number } =>
      Boolean(item.monument)
    );
  const noted = Object.entries(library.notes)
    .map(([slug, text]) => ({ monument: bySlug(slug), text }))
    .filter(
      (item): item is { monument: NonNullable<ReturnType<typeof bySlug>>; text: string } =>
        Boolean(item.monument) && Boolean(item.text.trim())
    );

  const progressItems = Object.entries(library.progress)
    .map(([slug, entry]) => ({ monument: bySlug(slug), ...entry }))
    .filter(
      (item): item is { monument: NonNullable<ReturnType<typeof bySlug>>; fraction: number; section: string } =>
        Boolean(item.monument) && item.fraction > 0.02
    )
    .sort((a, b) => b.fraction - a.fraction);

  const visitedMonuments = library.visited
    .map((slug) => bySlug(slug))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));

  const isEmpty =
    saved.length === 0 &&
    recent.length === 0 &&
    noted.length === 0 &&
    progressItems.length === 0 &&
    visitedMonuments.length === 0 &&
    library.savedTrails.length === 0;

  function exportLibrary() {
    const lines = ["# My Goa atlas library", ""];
    if (saved.length > 0) {
      lines.push("## Saved dossiers", "");
      for (const m of saved) {
        lines.push(`- **${m.name}** (${m.plateNumber}) — ${absoluteUrl(`/monuments/${m.slug}`)}`);
      }
      lines.push("");
    }
    if (recent.length > 0) {
      lines.push("## Recently viewed", "");
      for (const { monument, viewedAt } of recent) {
        lines.push(`- ${monument.name} — viewed ${formatViewedDate(viewedAt)}`);
      }
      lines.push("");
    }
    if (noted.length > 0) {
      lines.push("## Research notes", "");
      for (const { monument, text } of noted) {
        lines.push(`### ${monument.name}`, "", text, "");
      }
    }
    if (progressItems.length > 0) {
      lines.push("## Reading in progress", "");
      for (const { monument, fraction, section } of progressItems) {
        lines.push(
          `- **${monument.name}** — ${Math.round(fraction * 100)}% read (last section: ${section}) — ${absoluteUrl(`/monuments/${monument.slug}#${section}`)}`
        );
      }
      lines.push("");
    }
    if (visitedMonuments.length > 0) {
      lines.push("## Field checklist — visited", "");
      for (const m of visitedMonuments) {
        const stamp = library.visitedAt[m.slug];
        lines.push(
          `- ✓ ${m.name} (${m.plateNumber})${stamp ? ` — verified ${formatViewedDate(stamp)}` : ""}`
        );
      }
      lines.push("");
    }
    if (library.savedTrails.length > 0) {
      lines.push("## Saved trails", "");
      for (const trail of library.savedTrails) {
        lines.push(`### ${trail.name} — ${absoluteUrl(`/library?itinerary=${trail.slugs.join(",")}`)}`, "");
        trail.slugs.forEach((slug, i) => {
          const m = bySlug(slug);
          if (m) lines.push(`${i + 1}. ${m.name} (${m.plateNumber})`);
        });
        lines.push("");
      }
    }
    lines.push("Exported from GOA: BEYOND THE MONUMENTS — your library lives only on this device.");
    downloadTextFile("goa-my-library.md", `${lines.join("\n")}\n`, "text/markdown");
    setExportDone("md");
  }

  function exportLibraryJson() {
    const payload = {
      exportedAt: new Date().toISOString(),
      savedDossiers: saved.map((m) => ({
        slug: m.slug,
        name: m.name,
        plateNumber: m.plateNumber,
        url: absoluteUrl(`/monuments/${m.slug}`),
      })),
      recentlyViewed: recent.map(({ monument, viewedAt }) => ({
        slug: monument.slug,
        name: monument.name,
        viewedAt: new Date(viewedAt).toISOString(),
      })),
      notes: noted.map(({ monument, text }) => ({
        slug: monument.slug,
        name: monument.name,
        text,
        url: absoluteUrl(`/monuments/${monument.slug}#notes`),
      })),
      readingProgress: progressItems.map(({ monument, fraction, section }) => ({
        slug: monument.slug,
        name: monument.name,
        fraction: Number(fraction.toFixed(3)),
        section,
        resumeUrl: absoluteUrl(`/monuments/${monument.slug}#${section}`),
      })),
      visited: visitedMonuments.map((m) => ({
        slug: m.slug,
        name: m.name,
        plateNumber: m.plateNumber,
        verifiedAt: library.visitedAt[m.slug]
          ? new Date(library.visitedAt[m.slug]).toISOString()
          : null,
      })),
      savedTrails: library.savedTrails.map((trail) => ({
        name: trail.name,
        createdAt: new Date(trail.createdAt).toISOString(),
        stops: trail.slugs
          .map((slug) => bySlug(slug))
          .filter((m): m is NonNullable<typeof m> => Boolean(m))
          .map((m) => ({
            slug: m.slug,
            name: m.name,
            plateNumber: m.plateNumber,
            latitude: m.latitude,
            longitude: m.longitude,
            url: absoluteUrl(`/monuments/${m.slug}`),
          })),
      })),
    };
    downloadTextFile(
      "goa-my-library.json",
      `${JSON.stringify(payload, null, 2)}\n`,
      "application/json"
    );
    setExportDone("json");
  }

  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
          {saved.length} saved · {recent.length} recent · {noted.length} with notes ·{" "}
          {progressItems.length} in progress · {visitedMonuments.length}/{BASELINE_MONUMENTS.length} visited ·{" "}
          {library.savedTrails.length} saved {library.savedTrails.length === 1 ? "trail" : "trails"}
        </p>
        {!isEmpty ? (
          <span className="flex items-center gap-3">
            <button
              type="button"
              onClick={exportLibrary}
              aria-live="polite"
              className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-forest transition-colors hover:text-terracotta"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              {exportDone === "md" ? "Exported ✓" : "Export library (.md)"}
            </button>
            <button
              type="button"
              onClick={exportLibraryJson}
              aria-live="polite"
              className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-forest transition-colors hover:text-terracotta"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              {exportDone === "json" ? "Exported ✓" : "Export library (.json)"}
            </button>
          {confirmClear ? (
            <span className="flex items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-terracotta">
                Clear everything?
              </span>
              <button
                type="button"
                onClick={() => {
                  clearLibrary();
                  setConfirmClear(false);
                }}
                className="border border-terracotta bg-terracotta px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-paper"
              >
                Yes, clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="border border-hairline bg-ivory px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted hover:text-ink"
              >
                Keep
              </button>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted transition-colors hover:text-terracotta"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear library
            </button>
          )}
          </span>
        ) : null}
      </div>

      {isEmpty ? (
        <div className="border border-hairline bg-paper p-10 text-center">
          <p className="font-serif text-2xl font-semibold text-ink">
            Your library is empty — for now.
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
            Save dossiers with the bookmark button, and the ones you open will
            appear here. Everything is stored only in this browser, and works
            offline once installed.
          </p>
          <Link
            href="/monuments"
            className="mt-6 inline-flex items-center gap-2 border border-forest bg-forest px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-paper transition-colors hover:bg-forest-deep"
          >
            Browse the dossiers
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      ) : null}

      {saved.length > 0 ? (
        <section aria-labelledby="library-saved-title" className="flex flex-col gap-5">
          <h2 id="library-saved-title" className="flex items-center gap-2 font-serif text-3xl font-semibold text-ink">
            <Bookmark className="h-6 w-6 text-terracotta" aria-hidden="true" />
            Saved dossiers
          </h2>
          <div className="grid gap-5 md:grid-cols-2">
            {saved.map((monument) => (
              <article
                key={monument.slug}
                className="flex flex-col justify-between gap-4 border border-hairline bg-paper p-6"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs uppercase tracking-[0.14em] text-terracotta">
                      {monument.plateNumber} • {monument.category}
                    </span>
                    <EvidenceBadge status={monument.verificationStatus} />
                  </div>
                  <h3 className="font-serif text-2xl font-semibold text-ink">
                    <Link href={`/monuments/${monument.slug}`} className="hover:text-terracotta hover:underline">
                      {monument.name}
                    </Link>
                  </h3>
                  <p className="text-sm leading-relaxed text-ink-muted">{monument.summary}</p>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-hairline pt-3">
                  <Link
                    href={`/monuments/${monument.slug}`}
                    className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-terracotta hover:underline"
                  >
                    Open dossier
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleBookmark(monument.slug)}
                    className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted transition-colors hover:text-terracotta"
                  >
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {recent.length > 0 ? (
        <section aria-labelledby="library-recent-title" className="flex flex-col gap-5">
          <h2 id="library-recent-title" className="flex items-center gap-2 font-serif text-3xl font-semibold text-ink">
            <Clock3 className="h-6 w-6 text-terracotta" aria-hidden="true" />
            Recently viewed
          </h2>
          <ul className="flex flex-col border border-hairline bg-paper">
            {recent.map(({ monument, viewedAt }, index) => (
              <li
                key={monument.slug}
                className={`flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 ${
                  index > 0 ? "border-t border-hairline" : ""
                }`}
              >
                <Link
                  href={`/monuments/${monument.slug}`}
                  className="font-serif text-lg font-semibold text-ink hover:text-terracotta hover:underline"
                >
                  {monument.name}
                </Link>
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                  {monument.plateNumber} · viewed {formatViewedDate(viewedAt)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {noted.length > 0 ? (
        <section aria-labelledby="library-notes-title" className="flex flex-col gap-5">
          <h2 id="library-notes-title" className="flex items-center gap-2 font-serif text-3xl font-semibold text-ink">
            <NotebookPen className="h-6 w-6 text-terracotta" aria-hidden="true" />
            Your notes
          </h2>
          <div className="grid gap-5 md:grid-cols-2">
            {noted.map(({ monument, text }) => (
              <article key={monument.slug} className="flex flex-col gap-3 border border-hairline bg-paper p-6">
                <h3 className="font-serif text-xl font-semibold text-ink">
                  <Link href={`/monuments/${monument.slug}#notes`} className="hover:text-terracotta hover:underline">
                    {monument.name}
                  </Link>
                </h3>
                <p className="line-clamp-4 whitespace-pre-line text-sm leading-relaxed text-ink-muted">
                  {text}
                </p>
                <div className="mt-auto flex items-center justify-between border-t border-hairline pt-3">
                  <Link
                    href={`/monuments/${monument.slug}#notes`}
                    className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-terracotta hover:underline"
                  >
                    Continue note
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setNote(monument.slug, "")}
                    aria-label={`Delete note for ${monument.name}`}
                    className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted transition-colors hover:text-terracotta"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {progressItems.length > 0 ? (
        <section aria-labelledby="library-progress-title" className="flex flex-col gap-5">
          <h2 id="library-progress-title" className="flex items-center gap-2 font-serif text-3xl font-semibold text-ink">
            <BookOpenCheck className="h-6 w-6 text-terracotta" aria-hidden="true" />
            Continue reading
          </h2>
          <ul className="grid gap-4 md:grid-cols-2">
            {progressItems.map(({ monument, fraction, section }) => (
              <li key={monument.slug} className="border border-hairline bg-paper p-5">
                <div className="flex items-baseline justify-between gap-3">
                  <Link
                    href={`/monuments/${monument.slug}#${section}`}
                    className="font-serif text-xl font-semibold text-ink hover:text-terracotta hover:underline"
                  >
                    {monument.name}
                  </Link>
                  <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-terracotta">
                    {Math.round(fraction * 100)}% read
                  </span>
                </div>
                <div
                  className="mt-3 h-1.5 w-full bg-ivory"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(fraction * 100)}
                  aria-label={`${Math.round(fraction * 100)} percent through ${monument.name}`}
                >
                  <div className="h-full bg-terracotta" style={{ width: `${fraction * 100}%` }} />
                </div>
                <p className="mt-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                  Pick up at “{section.replaceAll("-", " ")}”
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="library-field-title" className="flex flex-col gap-5">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="library-field-title" className="flex items-center gap-2 font-serif text-3xl font-semibold text-ink">
            <Footprints className="h-6 w-6 text-terracotta" aria-hidden="true" />
            Field checklist
          </h2>
          <p aria-live="polite" className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
            {visitedMonuments.length} of {BASELINE_MONUMENTS.length} stood upon
          </p>
        </div>
        <div className="h-1.5 w-full bg-ivory" role="progressbar" aria-valuemin={0} aria-valuemax={BASELINE_MONUMENTS.length} aria-valuenow={visitedMonuments.length} aria-label="Field checklist progress">
          <div className="h-full bg-jade transition-[width]" style={{ width: `${(visitedMonuments.length / BASELINE_MONUMENTS.length) * 100}%` }} />
        </div>
        <ul className="grid gap-3 sm:grid-cols-2">
          {BASELINE_MONUMENTS.map((monument) => {
            const done = visitedMonuments.some((m) => m.slug === monument.slug);
            const stamp = library.visitedAt[monument.slug];
            return (
              <li key={monument.slug} className={`flex items-center justify-between gap-3 border p-4 ${done ? "border-jade/40 bg-jade/[0.06]" : "border-hairline bg-paper"}`}>
                <Link href={`/monuments/${monument.slug}`} className="min-w-0">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-terracotta">{monument.plateNumber}</span>
                  <span className={`block truncate font-serif text-lg font-semibold ${done ? "text-forest" : "text-ink"}`}>{monument.name}</span>
                  {done && stamp ? (
                    <span className="mt-0.5 flex items-center gap-1 font-mono text-[10px] text-jade">
                      <Stamp className="h-3 w-3" aria-hidden="true" />
                      Verified {formatViewedDate(stamp)}
                    </span>
                  ) : null}
                </Link>
                <button
                  type="button"
                  onClick={() => toggleVisited(monument.slug)}
                  aria-pressed={done}
                  aria-label={done ? `Unmark ${monument.name} as visited` : `Mark ${monument.name} as visited`}
                  className={`shrink-0 border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors ${done ? "border-jade bg-jade text-paper" : "border-hairline bg-ivory text-ink-muted hover:border-jade hover:text-jade"}`}
                >
                  {done ? "Visited ✓" : "Mark visited"}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {library.savedTrails.length > 0 ? (
        <section aria-labelledby="library-trails-title" className="flex flex-col gap-5">
          <h2 id="library-trails-title" className="flex items-center gap-2 font-serif text-3xl font-semibold text-ink">
            <RouteIcon className="h-6 w-6 text-terracotta" aria-hidden="true" />
            Saved trails
          </h2>
          <ul className="grid gap-4 md:grid-cols-2">
            {library.savedTrails.map((trail) => (
              <li key={trail.id} className="border border-hairline bg-paper p-5">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-serif text-xl font-semibold text-ink">{trail.name}</h3>
                  <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                    {trail.slugs.length} stops
                  </span>
                </div>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                  Saved {formatViewedDate(trail.createdAt)}
                </p>
                <ol className="mt-3 flex flex-col gap-1.5">
                  {trail.slugs.map((slug, i) => {
                    const m = bySlug(slug);
                    if (!m) return null;
                    return (
                      <li key={slug} className="flex items-baseline gap-2 text-sm">
                        <span className="font-mono text-[10px] font-semibold text-terracotta">{String(i + 1).padStart(2, "0")}</span>
                        <Link href={`/monuments/${m.slug}`} className="font-semibold text-ink hover:text-terracotta hover:underline">
                          {m.name}
                        </Link>
                        <span className="font-mono text-[10px] text-ink-muted">{m.plateNumber}</span>
                      </li>
                    );
                  })}
                </ol>
                <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-hairline pt-3">
                  <Link
                    href={`/library?itinerary=${trail.slugs.join(",")}`}
                    className="inline-flex items-center gap-1.5 border border-forest/30 bg-ivory px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-forest transition-colors hover:bg-forest hover:text-paper"
                  >
                    Open in itinerary
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => deleteSavedTrail(trail.id)}
                    aria-label={`Delete saved trail ${trail.name}`}
                    className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted transition-colors hover:text-terracotta"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
