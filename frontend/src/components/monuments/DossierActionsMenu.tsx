"use client";

import { Check, ChevronDown, Copy, Link2, Printer, Share2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { SITE_NAME, absoluteUrl } from "@/lib/site";

interface DossierActionsMenuProps {
  name: string;
  slug: string;
  plateNumber: string;
}

type ActionKey = "citation" | "link" | "share";

/**
 * Secondary dossier actions (cite / copy link / share / print) grouped
 * behind one disclosure so the hero toolbar stays calm.
 */
export function DossierActionsMenu({ name, slug, plateNumber }: DossierActionsMenuProps) {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState<ActionKey | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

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
      window.setTimeout(() => setOpen(false), 900);
    } else {
      window.prompt("Copy this dossier reference:", value);
    }
  }

  async function share() {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: name, text: `${name} — ${SITE_NAME}`, url });
        setOpen(false);
        return;
      } catch {
        // Cancelled or failed — fall through to clipboard.
      }
    }
    await copy(url, "share");
  }

  const itemClass =
    "flex w-full items-center gap-2 px-4 py-3 text-left font-mono text-[11px] uppercase tracking-[0.12em] text-ink transition-colors hover:bg-ivory";

  return (
    <div ref={rootRef} className="relative print:hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex min-h-11 items-center gap-1.5 border border-paper/25 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-shell/75 transition-colors hover:border-gold hover:text-gold"
      >
        More
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          role="menu"
          aria-label="Dossier actions"
          className="absolute right-0 top-[calc(100%+0.5rem)] z-40 w-52 border border-hairline bg-paper py-1.5 shadow-[0_24px_50px_-20px_rgba(5,18,12,0.55)]"
        >
          <button type="button" role="menuitem" onClick={() => copy(citation, "citation")} aria-live="polite" className={itemClass}>
            {done === "citation" ? <Check className="h-4 w-4 text-jade" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            {done === "citation" ? "Citation copied" : "Cite dossier"}
          </button>
          <button type="button" role="menuitem" onClick={() => copy(url, "link")} aria-live="polite" className={itemClass}>
            {done === "link" ? <Check className="h-4 w-4 text-jade" aria-hidden="true" /> : <Link2 className="h-4 w-4" aria-hidden="true" />}
            {done === "link" ? "Link copied" : "Copy link"}
          </button>
          <button type="button" role="menuitem" onClick={share} aria-live="polite" className={itemClass}>
            {done === "share" ? <Check className="h-4 w-4 text-jade" aria-hidden="true" /> : <Share2 className="h-4 w-4" aria-hidden="true" />}
            {done === "share" ? "Link copied" : "Share"}
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              window.print();
            }}
            className={itemClass}
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print dossier
          </button>
        </div>
      ) : null}
    </div>
  );
}
