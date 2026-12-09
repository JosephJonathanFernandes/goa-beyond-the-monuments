"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Container } from "@/components/ui/Container";

const PRIMARY_NAV = [
  { href: "/explore", label: "Explore" },
  { href: "/monuments", label: "Monuments" },
  { href: "/timelines", label: "Timelines" },
  { href: "/architecture", label: "Architecture" },
  { href: "/stories", label: "Stories" },
  { href: "/perspectives", label: "Perspectives" },
  { href: "/assistant", label: "Assistant" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    }
    if (mobileOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-paper/95 backdrop-blur-sm">
      <Container className="flex h-20 items-center justify-between gap-6">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="group flex flex-col focus-visible:outline-none"
        >
          <span className="font-serif text-xl font-semibold tracking-[0.04em] text-forest transition-colors group-hover:text-terracotta sm:text-2xl">
            GOA: BEYOND THE MONUMENTS
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
            Digital Heritage Archive
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-6 lg:flex">
          {PRIMARY_NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`border-b-2 py-1 text-sm font-medium transition-colors ${
                  active
                    ? "border-terracotta text-forest"
                    : "border-transparent text-ink-muted hover:border-hairline hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/sources"
            aria-current={pathname === "/sources" ? "page" : undefined}
            className={`border px-3 py-1.5 font-mono text-xs uppercase tracking-[0.12em] transition-colors ${
              pathname === "/sources"
                ? "border-forest bg-forest text-paper"
                : "border-forest/30 text-forest hover:border-forest hover:bg-forest hover:text-paper"
            }`}
          >
            Sources
          </Link>
          <Link
            href="/admin"
            aria-current={pathname === "/admin" ? "page" : undefined}
            className={`font-mono text-xs uppercase tracking-[0.12em] transition-colors ${
              pathname === "/admin"
                ? "text-terracotta underline"
                : "text-ink-muted hover:text-forest"
            }`}
          >
            CMS
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation-drawer"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-10 w-10 items-center justify-center border border-hairline bg-ivory text-ink transition-colors hover:border-forest lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </Container>

      {mobileOpen ? (
        <div
          id="mobile-navigation-drawer"
          className="border-t border-hairline bg-paper lg:hidden"
        >
          <Container className="flex flex-col py-4">
            <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-hairline">
              {PRIMARY_NAV.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`py-3 font-serif text-lg ${
                      active ? "font-semibold text-terracotta" : "text-ink"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/sources"
                onClick={() => setMobileOpen(false)}
                className="py-3 font-serif text-lg text-forest"
              >
                Sources &amp; Archives
              </Link>
              <Link
                href="/about"
                onClick={() => setMobileOpen(false)}
                className="py-3 font-serif text-lg text-ink-muted"
              >
                About &amp; Methodology
              </Link>
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="py-3 font-serif text-lg text-terracotta"
              >
                Editorial CMS
              </Link>
            </nav>
          </Container>
        </div>
      ) : null}
    </header>
  );
}
