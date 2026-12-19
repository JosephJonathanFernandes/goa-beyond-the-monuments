"use client";

import { Bookmark, BookmarkCheck } from "lucide-react";
import { toggleBookmark, useLibrary } from "@/lib/library";

interface BookmarkButtonProps {
  slug: string;
  name: string;
  tone?: "light" | "dark";
  compact?: boolean;
}

export function BookmarkButton({
  slug,
  name,
  tone = "light",
  compact = false,
}: BookmarkButtonProps) {
  const { bookmarks } = useLibrary();
  const saved = bookmarks.includes(slug);

  const toneClasses =
    tone === "dark"
      ? saved
        ? "border-gold bg-gold text-forest-void"
        : "border-paper/25 text-shell/75 hover:border-gold hover:text-gold"
      : saved
        ? "border-forest bg-forest text-paper"
        : "border-hairline bg-ivory text-forest hover:border-forest";

  return (
    <button
      type="button"
      onClick={() => toggleBookmark(slug)}
      aria-pressed={saved}
      aria-label={
        saved ? `Remove ${name} from your library` : `Save ${name} to your library`
      }
      className={`inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${toneClasses} ${
        compact ? "px-2 py-1.5" : "min-h-11 px-3 py-1.5"
      }`}
    >
      {saved ? (
        <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
      ) : (
        <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      {compact ? (saved ? "Saved" : "Save") : saved ? "In your library" : "Save dossier"}
    </button>
  );
}
