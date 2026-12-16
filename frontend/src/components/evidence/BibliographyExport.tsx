"use client";

import { Check, Copy, Download, FileText } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { copyText, downloadTextFile } from "@/lib/clipboard";
import type { CuratedSource } from "@/lib/heritage-data";

type CitationFormat = "bibtex" | "ris";

function clean(value: string): string {
  return value.replace(/[{}]/g, "").replace(/\s+/g, " ").trim();
}

function bibtexKey(code: string): string {
  return code
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function toBibtex(source: CuratedSource): string {
  const ref = clean(source.urlOrArchiveRef);
  const date = clean(source.publicationDate);
  const year = /^\d{4}/.test(date) ? date.slice(0, 4) : null;
  const noteParts = [
    source.sourceCode,
    year ? null : `Publication: ${date}`,
    source.sourceCategory,
    `Rights: ${clean(source.licenseOrRights)}`,
    ref,
  ].filter((part): part is string => Boolean(part));

  const fields = [
    `  title = {${clean(source.title)}}`,
    `  author = {${clean(source.authorOrInstitution)}}`,
  ];
  if (year) fields.push(`  year = {${year}}`);
  fields.push(`  howpublished = {${clean(source.archiveCollection)}}`);
  fields.push(`  note = {${noteParts.join(". ")}}`);
  if (/^https?:\/\//i.test(ref)) {
    fields.push(`  url = {${ref}}`);
  }
  return `@misc{${bibtexKey(source.sourceCode)},\n${fields.join(",\n")}\n}`;
}

function toRis(source: CuratedSource): string {
  const ref = clean(source.urlOrArchiveRef);
  const date = clean(source.publicationDate);
  const year = /^\d{4}/.test(date) ? date.slice(0, 4) : null;
  const lines = [
    "TY  - GEN",
    `ID  - ${source.sourceCode}`,
    `TI  - ${clean(source.title)}`,
    `AU  - ${clean(source.authorOrInstitution)}`,
  ];
  if (year) lines.push(`PY  - ${year}`);
  lines.push(`PB  - ${clean(source.archiveCollection)}`);
  lines.push(
    `N1  - ${year ? "" : `Publication: ${date}. `}${source.sourceCategory}. Rights: ${clean(
      source.licenseOrRights
    )}. ${ref}`
  );
  if (/^https?:\/\//i.test(ref)) {
    lines.push(`UR  - ${ref}`);
  }
  lines.push("ER  -");
  return lines.join("\n");
}

export function BibliographyExport({ sources }: { sources: CuratedSource[] }) {
  const [format, setFormat] = useState<CitationFormat>("bibtex");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2400);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const contents = useMemo(() => {
    const header =
      format === "bibtex"
        ? "% GOA: BEYOND THE MONUMENTS — curated source bibliography"
        : "GOA: BEYOND THE MONUMENTS — curated source bibliography";
    const entries = sources.map((source) =>
      format === "bibtex" ? toBibtex(source) : toRis(source)
    );
    return `${header}\n\n${entries.join("\n\n")}\n`;
  }, [format, sources]);

  const filename = `goa-heritage-bibliography.${format === "bibtex" ? "bib" : "ris"}`;

  async function copyBibliography() {
    const ok = await copyText(contents);
    if (ok) setCopied(true);
  }

  return (
    <div className="flex flex-col gap-4 border border-hairline bg-paper p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <FileText className="mt-0.5 h-5 w-5 shrink-0 text-terracotta" aria-hidden="true" />
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-terracotta">
            Research export
          </p>
          <p className="mt-1 text-sm leading-relaxed text-ink-muted">
            Export all {sources.length} registered references as a citation
            file. Nothing is added that the records do not contain.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div
          role="group"
          aria-label="Citation format"
          className="inline-flex border border-hairline"
        >
          {(["bibtex", "ris"] as const).map((option) => {
            const active = format === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setFormat(option)}
                aria-pressed={active}
                className={`px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
                  active
                    ? "bg-forest text-paper"
                    : "bg-ivory text-ink-muted hover:text-ink"
                }`}
              >
                {option === "bibtex" ? "BibTeX" : "RIS"}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={copyBibliography}
          aria-live="polite"
          className="inline-flex items-center gap-1.5 border border-hairline bg-ivory px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink transition-colors hover:border-forest"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-jade" aria-hidden="true" />
          ) : (
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {copied ? "Copied" : "Copy"}
        </button>

        <button
          type="button"
          onClick={() => downloadTextFile(filename, contents, "text/plain")}
          className="inline-flex items-center gap-1.5 bg-forest px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-paper transition-colors hover:bg-forest-deep"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Download
        </button>
      </div>
    </div>
  );
}
