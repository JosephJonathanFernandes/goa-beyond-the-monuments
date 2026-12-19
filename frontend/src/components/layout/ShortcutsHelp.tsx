"use client";

import { Keyboard, X } from "lucide-react";
import { useEffect, useRef } from "react";

const SHORTCUTS: Array<[string, string]> = [
  ["⌘K / Ctrl+K", "Open the atlas index (search everything)"],
  ["/", "Open the atlas index from anywhere"],
  ["↑ ↓", "Move through search results"],
  ["Enter", "Open the highlighted result"],
  ["Esc", "Close search, menus, and dialogs"],
  ["← →", "Step through a dossier timeline (when its slider is focused)"],
  ["Alt + ← →", "Previous / next dossier"],
  ["?", "Show this shortcuts panel"],
];

export function ShortcutsHelp() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable;
      if (event.key === "?" && !typing && !event.metaKey && !event.ctrlKey) {
        const dialog = dialogRef.current;
        if (dialog && !dialog.open) {
          event.preventDefault();
          dialog.showModal();
        }
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        aria-label="Keyboard shortcuts"
        title="Keyboard shortcuts (?)"
        className="fixed bottom-20 right-4 z-[60] hidden h-10 w-10 items-center justify-center border border-hairline bg-paper/95 text-ink-muted shadow-lg backdrop-blur transition-colors hover:border-forest hover:text-forest print:hidden sm:inline-flex md:bottom-4"
      >
        <Keyboard className="h-4 w-4" aria-hidden="true" />
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="shortcuts-title"
        onClick={(event) => {
          if (event.target === dialogRef.current) dialogRef.current?.close();
        }}
        className="w-[min(30rem,calc(100vw-2rem))] border border-gold/40 bg-paper p-0 text-ink backdrop:bg-forest-void/70 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-start justify-between gap-4 border-b border-hairline bg-forest-deep p-5 text-shell">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold">
              Keyboard
            </p>
            <h2 id="shortcuts-title" className="mt-1 font-serif text-2xl font-semibold text-paper">
              Shortcuts for the whole atlas
            </h2>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close shortcuts"
            className="shrink-0 border border-paper/20 p-2 text-shell/70 transition-colors hover:border-gold hover:text-gold"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <dl className="flex flex-col">
          {SHORTCUTS.map(([key, action], index) => (
            <div
              key={key}
              className={`flex items-center justify-between gap-4 px-5 py-3 ${
                index % 2 === 0 ? "bg-paper" : "bg-ivory/60"
              }`}
            >
              <dt>
                <kbd className="border border-hairline bg-ivory px-2 py-1 font-mono text-[11px] font-semibold text-forest shadow-sm">
                  {key}
                </kbd>
              </dt>
              <dd className="text-right text-sm text-ink-muted">{action}</dd>
            </div>
          ))}
        </dl>
        <p className="border-t border-hairline bg-linen/60 px-5 py-3 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
          Evidence before eloquence — at keyboard speed
        </p>
      </dialog>
    </>
  );
}
