"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertTriangle, ArrowLeft, RotateCcw } from "lucide-react";
import { Container } from "@/components/ui/Container";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Surface the failure in the console without exposing it to the page.
    console.error(error);
  }, [error]);

  return (
    <div className="relative overflow-hidden border-b border-forest-deep bg-forest-void text-shell">
      <div className="absolute inset-0 opacity-[0.05] azulejo" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -right-24 -top-28 h-96 w-96 rounded-full bg-terracotta/15 blur-3xl"
        aria-hidden="true"
      />
      <Container className="relative py-20 sm:py-28">
        <div className="max-w-2xl">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 text-gold" aria-hidden="true" />
            <p className="eyebrow text-gold">Unexpected interruption · Record withheld</p>
          </div>
          <h1 className="balance mt-6 font-serif text-[clamp(2.4rem,5.5vw,4.2rem)] font-medium leading-[0.98] tracking-tight text-paper">
            Something disturbed the archive.
          </h1>
          <p className="pretty mt-5 max-w-xl text-base leading-relaxed text-shell/70">
            This section failed to load. Rather than show you an incomplete record,
            we have stopped. You can try the section again, or return to the
            frontispiece and take another route.
          </p>

          {error.digest ? (
            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-shell/40">
              Reference: {error.digest}
            </p>
          ) : null}

          <div className="mt-9 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-2 bg-brass px-6 py-3 font-mono text-xs uppercase tracking-[0.14em] text-forest-deep transition-colors hover:bg-gold"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Try again
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-2 border border-paper/30 px-6 py-3 font-mono text-xs uppercase tracking-[0.14em] text-paper transition-colors hover:border-gold hover:text-gold"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Return to the frontispiece
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
}
