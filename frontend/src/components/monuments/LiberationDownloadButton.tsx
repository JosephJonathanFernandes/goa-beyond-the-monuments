"use client";

import { Download } from "lucide-react";
import { downloadTextFile } from "@/lib/clipboard";

/** Hero download action for the liberation history (client-only click). */
export function LiberationDownloadButton({ contents }: { contents: string }) {
  return (
    <button
      type="button"
      onClick={() => downloadTextFile("goa-liberation-history.md", contents, "text/markdown")}
      className="inline-flex items-center gap-1.5 border border-paper/25 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-shell/75 transition-colors hover:border-gold hover:text-gold"
    >
      <Download className="h-3.5 w-3.5" aria-hidden="true" />
      Download Markdown
    </button>
  );
}
