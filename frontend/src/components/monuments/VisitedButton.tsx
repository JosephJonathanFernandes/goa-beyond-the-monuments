"use client";

import { Check, Footprints } from "lucide-react";
import { toggleVisited, useLibrary } from "@/lib/library";

/**
 * "I've stood here" field checklist toggle. Purely personal bookkeeping —
 * it records the visitor's own claim, never a review or rating.
 */
export function VisitedButton({ slug, name }: { slug: string; name: string }) {
  const { visited } = useLibrary();
  const done = visited.includes(slug);

  return (
    <button
      type="button"
      onClick={() => toggleVisited(slug)}
      aria-pressed={done}
      aria-label={
        done
          ? `Unmark ${name} from your field checklist`
          : `Mark ${name} as visited on your field checklist`
      }
      className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
        done
          ? "border-jade bg-jade text-paper"
          : "border-paper/25 text-shell/75 hover:border-jade hover:text-jade"
      }`}
    >
      {done ? (
        <Check className="h-3.5 w-3.5" aria-hidden="true" />
      ) : (
        <Footprints className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      {done ? "Visited ✓" : "Mark visited"}
    </button>
  );
}
