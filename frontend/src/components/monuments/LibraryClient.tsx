"use client";

import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  Clock3,
  Download,
  NotebookPen,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import { downloadTextFile } from "@/lib/clipboard";
import { BASELINE_MONUMENTS } from "@/lib/heritage-data";
import { absoluteUrl } from "@/lib/site";
import {
  clearLibrary,
  formatViewedDate,
  setNote,
  toggleBookmark,
  useLibrary,
} from "@/lib/library";

function bySlug(slug: string) {
  return BASELINE_MONUMENTS.find((m) => m.slug === slug);
}

export function LibraryClient() {
  const library = useLibrary();
  const [confirmClear, setConfirmClear] = useState(false);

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

  const isEmpty =
    saved.length === 0 && recent.length === 0 && noted.length === 0;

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
    lines.push("Exported from GOA: BEYOND THE MONUMENTS — your library lives only on this device.");
    downloadTextFile("goa-my-library.md", `${lines.join("\n")}\n`, "text/markdown");
  }

  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
          {saved.length} saved · {recent.length} recent · {noted.length} with notes
        </p>
        {!isEmpty ? (
          <span className="flex items-center gap-3">
            <button
              type="button"
              onClick={exportLibrary}
              className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-forest transition-colors hover:text-terracotta"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Export library (.md)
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
    </div>
  );
}
