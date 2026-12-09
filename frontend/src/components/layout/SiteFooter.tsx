import Link from "next/link";
import { Container } from "@/components/ui/Container";

const DISCOVERY_LINKS = [
  { href: "/explore", label: "Explore Map" },
  { href: "/monuments", label: "Monuments Directory" },
  { href: "/timelines", label: "Historical Timelines" },
  { href: "/architecture", label: "Architecture" },
  { href: "/stories", label: "Curated Stories" },
];

const INTELLIGENCE_LINKS = [
  { href: "/perspectives", label: "Historical Perspectives" },
  { href: "/assistant", label: "AI Heritage Assistant" },
  { href: "/sources", label: "Sources & Archives" },
  { href: "/about", label: "About & Methodology" },
  { href: "/admin", label: "Editorial CMS" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-forest-deep bg-forest text-ivory">
      <Container className="py-16">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-5">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
              GOA: BEYOND THE MONUMENTS
            </p>
            <h2 className="font-serif text-2xl font-semibold text-paper sm:text-3xl">
              Every monument has more than one story.
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-ivory/80">
              An evidence-based digital heritage platform dedicated to Goan history,
              architecture, and living cultural landscapes. Facts, scholarly interpretations,
              oral traditions, and open historical gaps are clearly separated.
            </p>
            <p className="mt-2 border-l-2 border-gold/60 pl-3 font-mono text-[11px] leading-relaxed text-ivory/75">
              Phase 1 Product Foundation: Baseline summaries reflect established historical
              consensus; full primary archival citations and photography licensing are
              scheduled for Phase 2 ingestion.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-2 lg:col-span-7 lg:pl-12">
            <div>
              <h3 className="mb-4 font-mono text-xs uppercase tracking-[0.18em] text-gold">
                Exploration
              </h3>
              <ul className="flex flex-col gap-2.5 text-sm">
                {DISCOVERY_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-ivory/80 transition-colors hover:text-paper hover:underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="mb-4 font-mono text-xs uppercase tracking-[0.18em] text-gold">
                Scholarship &amp; Sources
              </h3>
              <ul className="flex flex-col gap-2.5 text-sm">
                {INTELLIGENCE_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-ivory/80 transition-colors hover:text-paper hover:underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-4 border-t border-paper/15 pt-8 font-mono text-[11px] uppercase tracking-[0.14em] text-ivory/65 sm:flex-row sm:items-center">
          <span>Goa, India • Open Digital Heritage Initiative</span>
          <span>No Fabricated Citations • No Unattributed Visuals</span>
        </div>
      </Container>
    </footer>
  );
}
