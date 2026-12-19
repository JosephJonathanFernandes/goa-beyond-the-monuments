"use client";

import { Check, Copy, Link2, Printer, Share2 } from "lucide-react";
import { useEffect, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { SITE_NAME, absoluteUrl } from "@/lib/site";

interface DossierActionsProps {
  name: string;
  slug: string;
  plateNumber: string;
}

type ActionKey = "citation" | "link" | "share";

export function DossierActions({ name, slug, plateNumber }: DossierActionsProps) {
  const [done, setDone] = useState<ActionKey | null>(null);

  useEffect(() => {
    if (!done) return;
    const timer = window.setTimeout(() => setDone(null), 2400);
    return () => window.clearTimeout(timer);
  }, [done]);

  const url = absoluteUrl(`/monuments/${slug}`);
  const citation = `${name}. ${SITE_NAME}, ${plateNumber}. ${url}`;

  async function copy(value: string, key: ActionKey) {
    const copied = await copyText(value);
    if (copied) {
      setDone(key);
    } else {
      // Last resort: surface the value so it is never lost.
      window.prompt("Copy this dossier reference:", value);
    }
  }

  async function share() {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: name, text: `${name} — ${SITE_NAME}`, url });
        return;
      } catch {
        // User cancelled or the share failed — fall through to clipboard.
      }
    }
    await copy(url, "share");
  }

  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      <button
        type="button"
        onClick={() => copy(citation, "citation")}
        aria-live="polite"
        className="inline-flex items-center gap-1.5 border border-paper/25 px-3 py-1.5 min-h-11 font-mono text-[10px] uppercase tracking-[0.12em] text-shell/75 transition-colors hover:border-gold hover:text-gold"
      >
        {done === "citation" ? (
          <Check className="h-3.5 w-3.5 text-jade" aria-hidden="true" />
        ) : (
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        {done === "citation" ? "Citation copied" : "Cite"}
      </button>

      <button
        type="button"
        onClick={() => copy(url, "link")}
        aria-live="polite"
        className="inline-flex items-center gap-1.5 border border-paper/25 px-3 py-1.5 min-h-11 font-mono text-[10px] uppercase tracking-[0.12em] text-shell/75 transition-colors hover:border-gold hover:text-gold"
      >
        {done === "link" ? (
          <Check className="h-3.5 w-3.5 text-jade" aria-hidden="true" />
        ) : (
          <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        {done === "link" ? "Link copied" : "Copy link"}
      </button>

      <button
        type="button"
        onClick={share}
        aria-live="polite"
        className="inline-flex items-center gap-1.5 border border-paper/25 px-3 py-1.5 min-h-11 font-mono text-[10px] uppercase tracking-[0.12em] text-shell/75 transition-colors hover:border-gold hover:text-gold"
      >
        {done === "share" ? (
          <Check className="h-3.5 w-3.5 text-jade" aria-hidden="true" />
        ) : (
          <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        {done === "share" ? "Link copied" : "Share"}
      </button>

      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex items-center gap-1.5 border border-paper/25 px-3 py-1.5 min-h-11 font-mono text-[10px] uppercase tracking-[0.12em] text-shell/75 transition-colors hover:border-gold hover:text-gold"
      >
        <Printer className="h-3.5 w-3.5" aria-hidden="true" />
        Print
      </button>
    </div>
  );
}
