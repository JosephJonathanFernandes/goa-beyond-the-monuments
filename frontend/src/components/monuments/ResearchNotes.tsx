"use client";

import { Check, Copy, Download, NotebookPen, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { copyText, downloadTextFile } from "@/lib/clipboard";
import { setNote, useLibrary } from "@/lib/library";

interface ResearchNotesProps {
  slug: string;
  name: string;
}

type NoteAction = "copy" | "download" | "clear" | null;

export function ResearchNotes({ slug, name }: ResearchNotesProps) {
  const { notes } = useLibrary();
  const [action, setAction] = useState<NoteAction>(null);
  const value = notes[slug] ?? "";
  const words = value.trim() ? value.trim().split(/\s+/).length : 0;

  useEffect(() => {
    if (!action) return;
    const timer = window.setTimeout(() => setAction(null), 2400);
    return () => window.clearTimeout(timer);
  }, [action]);

  async function copyNote() {
    if (!value.trim()) return;
    const ok = await copyText(`# Notes — ${name}\n\n${value}`);
    if (ok) setAction("copy");
  }

  function downloadNote() {
    if (!value.trim()) return;
    downloadTextFile(
      `${slug}-notes.md`,
      `# Notes — ${name}\n\n${value}\n`,
      "text/markdown"
    );
    setAction("download");
  }

  function clearNote() {
    setNote(slug, "");
    setAction("clear");
  }

  return (
    <section aria-labelledby="research-notes-title" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="research-notes-title"
          className="flex items-center gap-2 font-serif text-3xl font-semibold text-ink"
        >
          <NotebookPen className="h-6 w-6 text-terracotta" aria-hidden="true" />
          Your research notes
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
          Private · saved on this device · {words} {words === 1 ? "word" : "words"}
        </span>
      </div>

      <label htmlFor="dossier-notes" className="sr-only">
        Research notes for {name}
      </label>
      <textarea
        id="dossier-notes"
        value={value}
        onChange={(event) => setNote(slug, event.target.value)}
        rows={5}
        placeholder={`Jot observations, questions for the archive, or sources to follow up about ${name}…`}
        className="w-full resize-y border border-hairline bg-paper p-4 text-sm leading-relaxed text-ink placeholder:text-ink-muted focus:border-forest focus:outline-none"
      />

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={copyNote}
          disabled={!value.trim()}
          aria-live="polite"
          className="inline-flex items-center gap-1.5 border border-forest/25 bg-ivory px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-forest transition-colors hover:bg-forest hover:text-paper disabled:cursor-not-allowed disabled:opacity-40"
        >
          {action === "copy" ? (
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {action === "copy" ? "Copied" : "Copy notes"}
        </button>
        <button
          type="button"
          onClick={downloadNote}
          disabled={!value.trim()}
          aria-live="polite"
          className="inline-flex items-center gap-1.5 border border-forest/25 bg-ivory px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-forest transition-colors hover:bg-forest hover:text-paper disabled:cursor-not-allowed disabled:opacity-40"
        >
          {action === "download" ? (
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {action === "download" ? "Downloaded" : "Download .md"}
        </button>
        <button
          type="button"
          onClick={clearNote}
          disabled={!value.trim()}
          aria-live="polite"
          className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted transition-colors hover:text-terracotta disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          {action === "clear" ? "Cleared" : "Clear"}
        </button>
        <p className="ml-auto hidden font-mono text-[10px] text-ink-muted sm:block">
          Notes never leave this browser.
        </p>
      </div>
    </section>
  );
}
