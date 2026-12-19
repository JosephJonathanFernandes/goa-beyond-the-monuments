"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

interface DossierShortcutsProps {
  previousSlug: string | null;
  nextSlug: string | null;
}

/** Alt+← / Alt+→ move between neighbouring dossiers (see ShortcutsHelp). */
export function DossierShortcuts({ previousSlug, nextSlug }: DossierShortcutsProps) {
  const router = useRouter();

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (!event.altKey) return;
      const target = event.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable;
      if (typing) return;

      if (event.key === "ArrowRight" && nextSlug) {
        event.preventDefault();
        router.push(`/monuments/${nextSlug}`);
      } else if (event.key === "ArrowLeft" && previousSlug) {
        event.preventDefault();
        router.push(`/monuments/${previousSlug}`);
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [previousSlug, nextSlug, router]);

  return null;
}
