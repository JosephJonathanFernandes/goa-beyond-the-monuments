"use client";

import { useEffect } from "react";
import { setProgress } from "@/lib/library";

/**
 * Records how far a reader has travelled through a dossier (fraction of the
 * article scrolled + the section currently in view). Writes are throttled
 * and only ever move forward. Renders nothing.
 */
export function ReadingProgressTracker({
  slug,
  sectionIds,
}: {
  slug: string;
  sectionIds: string[];
}) {
  useEffect(() => {
    let ticking = false;
    let lastSection = "";

    function measure() {
      ticking = false;
      const doc = document.documentElement;
      const total = doc.scrollHeight - window.innerHeight;
      const fraction = total > 0 ? Math.min(1, Math.max(0, window.scrollY / total)) : 0;

      let section = sectionIds[0] ?? "";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.4) {
          section = id;
        }
      }
      if (section !== lastSection) {
        lastSection = section;
      }
      setProgress(slug, { fraction, section });
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(measure);
      }
    }

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [slug, sectionIds]);

  return null;
}
