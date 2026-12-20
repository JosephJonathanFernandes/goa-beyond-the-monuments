"use client";

import Link from "next/link";
import { MapPin, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { BookmarkButton } from "@/components/monuments/BookmarkButton";
import { ListenDossier } from "@/components/monuments/ListenDossier";
import { Container } from "@/components/ui/Container";

interface DossierStickyBarProps {
  slug: string;
  name: string;
  plateNumber: string;
  /** Short spoken intro for the listen control. */
  listenTitle: string;
  listenParagraphs: string[];
}

/**
 * Compact action bar that slides in under the site header once the reader
 * has scrolled past the dossier hero — Save / Listen / Ask / Map stay
 * reachable without scrolling back up.
 */
export function DossierStickyBar({
  slug,
  name,
  plateNumber,
  listenTitle,
  listenParagraphs,
}: DossierStickyBarProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("dossier-hero");
    if (!hero) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { threshold: 0 }
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      aria-hidden={!visible}
      className={`fixed inset-x-0 top-[5.875rem] z-30 hidden border-b border-hairline bg-paper/95 shadow-sm backdrop-blur-md transition-transform duration-300 print:hidden md:block ${
        visible ? "translate-y-0" : "pointer-events-none -translate-y-[110%]"
      }`}
    >
      <Container className="flex min-h-14 items-center justify-between gap-3 py-2">
        <p className="flex min-w-0 items-baseline gap-2.5">
          <span className="hidden shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-terracotta sm:inline">
            {plateNumber}
          </span>
          <span className="truncate font-serif text-base font-semibold text-ink sm:text-lg">
            {name}
          </span>
        </p>

        <div className="flex shrink-0 items-center gap-2">
          <BookmarkButton slug={slug} name={name} compact />
          <span className="hidden sm:inline-flex">
            <ListenDossier tone="light" title={listenTitle} paragraphs={listenParagraphs} />
          </span>
          <Link
            href={`/assistant?monument=${slug}`}
            className="hidden items-center gap-1.5 border border-forest/25 bg-ivory px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-forest transition-colors hover:bg-forest hover:text-paper md:inline-flex"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Ask
          </Link>
          <Link
            href={`/explore?site=${slug}`}
            className="inline-flex items-center gap-1.5 border border-hairline bg-ivory px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-forest transition-colors hover:border-forest"
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            Map
          </Link>
        </div>
      </Container>
    </div>
  );
}
