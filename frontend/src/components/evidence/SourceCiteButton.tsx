"use client";

import { Check, Quote } from "lucide-react";
import { useEffect, useState } from "react";
import { copyText } from "@/lib/clipboard";
import type { CuratedSource } from "@/lib/heritage-data";

export function SourceCiteButton({ source }: { source: CuratedSource }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const citation = `${source.authorOrInstitution}. ${source.title}. ${source.publicationDate}. ${source.archiveCollection}. [${source.sourceCode}] ${source.urlOrArchiveRef}`;

  async function handleCopy() {
    const ok = await copyText(citation);
    if (ok) setCopied(true);
    else window.prompt("Copy this reference:", citation);
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-live="polite"
      className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-forest transition-colors hover:text-terracotta"
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-jade" aria-hidden="true" />
      ) : (
        <Quote className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      {copied ? "Citation copied" : "Cite source"}
    </button>
  );
}
