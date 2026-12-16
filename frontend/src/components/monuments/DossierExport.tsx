"use client";

import { Check, Download, FileJson, FileText } from "lucide-react";
import { useEffect, useState } from "react";
import { downloadTextFile } from "@/lib/clipboard";

export interface ExportFile {
  label: string;
  description: string;
  filename: string;
  contents: string;
  mime: string;
}

interface DossierExportProps {
  title?: string;
  description?: string;
  files: ExportFile[];
}

export function DossierExport({
  title = "Research export",
  description = "Download this dossier as a citation-friendly document or a machine-readable record. Contents are generated from the curated fields only.",
  files,
}: DossierExportProps) {
  const [done, setDone] = useState<string | null>(null);

  useEffect(() => {
    if (!done) return;
    const timer = window.setTimeout(() => setDone(null), 2400);
    return () => window.clearTimeout(timer);
  }, [done]);

  return (
    <div className="flex flex-col gap-4 border border-hairline bg-paper p-6 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <Download className="mt-0.5 h-5 w-5 shrink-0 text-terracotta" aria-hidden="true" />
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-terracotta">
            {title}
          </p>
          <p className="mt-1 max-w-xl text-sm leading-relaxed text-ink-muted">
            {description}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {files.map((file) => {
          const Icon = file.mime.includes("json") ? FileJson : FileText;
          const active = done === file.filename;
          return (
            <button
              key={file.filename}
              type="button"
              onClick={() => {
                downloadTextFile(file.filename, file.contents, file.mime);
                setDone(file.filename);
              }}
              aria-live="polite"
              title={file.description}
              className="inline-flex items-center gap-1.5 border border-forest/25 bg-ivory px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-forest transition-colors hover:bg-forest hover:text-paper"
            >
              {active ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {active ? "Downloaded" : file.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
