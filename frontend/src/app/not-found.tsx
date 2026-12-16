import Link from "next/link";
import { ArrowLeft, Compass, Search } from "lucide-react";
import { Container } from "@/components/ui/Container";

const SUGGESTIONS = [
  { href: "/monuments", label: "Monument Dossiers" },
  { href: "/explore", label: "Heritage Map" },
  { href: "/timelines", label: "Historical Timelines" },
  { href: "/sources", label: "Sources & Provenance" },
];

export default function NotFound() {
  return (
    <div className="relative overflow-hidden border-b border-forest-deep bg-forest text-shell">
      <div className="absolute inset-0 opacity-[0.05] azulejo" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -right-24 -top-28 h-96 w-96 rounded-full bg-gold/10 blur-3xl"
        aria-hidden="true"
      />
      <Container className="relative grid gap-12 py-20 sm:py-28 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <div className="flex items-center gap-3">
            <span className="font-serif text-2xl italic leading-none text-gold/70">404</span>
            <span className="h-px w-8 bg-gold/50" aria-hidden="true" />
            <p className="eyebrow text-gold">Uncharted territory · Missing record</p>
          </div>
          <h1 className="balance mt-6 font-serif text-[clamp(2.6rem,6vw,5rem)] font-medium leading-[0.94] tracking-tight text-paper">
            This page is not in the archive.
          </h1>
          <p className="pretty mt-6 max-w-xl text-base leading-relaxed text-shell/70">
            The dossier you are looking for may have moved, been renamed, or never
            existed. In the spirit of the archive, we would rather admit the gap than
            invent a citation.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-brass px-6 py-3 font-mono text-xs uppercase tracking-[0.14em] text-forest-deep transition-colors hover:bg-gold"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Return to the frontispiece
            </Link>
            <button
              type="button"
              data-atlas-open
              className="inline-flex items-center gap-2 border border-paper/30 px-6 py-3 font-mono text-xs uppercase tracking-[0.14em] text-paper transition-colors hover:border-gold hover:text-gold"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              Search the archive
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="border border-paper/15 bg-forest-deep/40 p-6">
            <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-gold">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              Suggested routes
            </p>
            <ul className="mt-4 flex flex-col divide-y divide-paper/10">
              {SUGGESTIONS.map((item, index) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group flex items-center justify-between gap-4 py-3 text-sm text-shell/75 transition-colors hover:text-paper"
                  >
                    <span className="flex items-center gap-3">
                      <span className="font-mono text-[10px] text-gold/60">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {item.label}
                    </span>
                    <span
                      className="text-gold/50 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    >
                      &rarr;
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </div>
  );
}
