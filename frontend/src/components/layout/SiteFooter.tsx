import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { Container } from "@/components/ui/Container";

const DISCOVERY_LINKS = [
  { href: "/explore", label: "Heritage Map" },
  { href: "/monuments", label: "Monument Dossiers" },
  { href: "/liberation", label: "Liberation & Struggle" },
  { href: "/trails", label: "Field Trails" },
  { href: "/materials", label: "Materials Index" },
  { href: "/timelines", label: "Historical Timelines" },
  { href: "/architecture", label: "Architecture & Craft" },
  { href: "/stories", label: "Stories & Comparisons" },
];

const INTELLIGENCE_LINKS = [
  { href: "/perspectives", label: "Historical Perspectives" },
  { href: "/assistant", label: "AI Heritage Assistant" },
  { href: "/library", label: "Your Research Library" },
  { href: "/api", label: "Open Data API" },
  { href: "/sources", label: "Sources & Provenance" },
  { href: "/about", label: "About & Methodology" },
  { href: "/admin", label: "Editorial CMS" },
];

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-forest-void bg-forest-void text-shell">
      <div className="absolute inset-0 opacity-[0.05] azulejo" aria-hidden="true" />
      <div className="relative">
        <Container className="border-b border-paper/10 py-14 sm:py-20">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="flex flex-col gap-6 lg:col-span-6">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center border border-gold/40 bg-forest/60 font-serif text-xl font-semibold text-gold">
                  G
                </span>
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-gold">
                  Goa: Beyond the Monuments
                </p>
              </div>
              <h2 className="max-w-[15ch] font-serif text-[clamp(2.2rem,4vw,3.4rem)] font-medium leading-[1.02] text-paper">
                Every monument has more than{" "}
                <em className="font-light text-brass">one story</em>.
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-shell/65">
                An independent, evidence-based digital heritage archive for Goa — built to
                separate established fact from scholarly interpretation, oral memory, and the
                silences that remain.
              </p>
              <p className="max-w-md border-l border-gold/40 pl-4 font-mono text-[10px] leading-relaxed text-shell/50">
                No fabricated citations. Every photograph is freely licensed and credited inline
                (see <Link href="/credits" className="underline hover:text-gold">photo credits</Link>). Drafts and AI summaries
                never publish without human editorial review.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-2 lg:col-span-6 lg:pl-10">
              <div>
                <h3 className="mb-5 font-mono text-[9px] uppercase tracking-[0.22em] text-gold">
                  Exploration
                </h3>
                <ul className="flex flex-col gap-3 text-sm">
                  {DISCOVERY_LINKS.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-shell/70 transition-colors hover:text-paper hover:underline"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="mb-5 font-mono text-[9px] uppercase tracking-[0.22em] text-gold">
                  Scholarship
                </h3>
                <ul className="flex flex-col gap-3 text-sm">
                  {INTELLIGENCE_LINKS.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-shell/70 transition-colors hover:text-paper hover:underline"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </Container>

        <Container className="flex flex-col gap-5 py-7 font-mono text-[9px] uppercase tracking-[0.16em] text-shell/60 sm:flex-row sm:items-center sm:justify-between">
          <p>Goa, India · 15.49° N, 73.91° E</p>
          <p className="order-3 sm:order-none">Evidence before eloquence · Vol. I</p>
          <Link
            href="#main-content"
            className="inline-flex items-center gap-2 transition-colors hover:text-gold"
          >
            Return to top
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Container>
      </div>
    </footer>
  );
}
