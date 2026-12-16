"use client";

import { Check, Quote } from "lucide-react";
import { useEffect, useState } from "react";
import { copyText } from "@/lib/clipboard";

/** Copies a formatted citation for a single claim. */
export function ClaimCiteButton({ citation }: { citation: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function handleCopy() {
    const ok = await copyText(citation);
    if (ok) {
      setCopied(true);
    } else {
      window.prompt("Copy this claim citation:", citation);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-live="polite"
      className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.1em] text-forest transition-colors hover:text-terracotta"
    >
      {copied ? (
        <Check className="h-3 w-3 text-jade" aria-hidden="true" />
      ) : (
        <Quote className="h-3 w-3" aria-hidden="true" />
      )}
      {copied ? "Copied" : "Cite claim"}
    </button>
  );
}
