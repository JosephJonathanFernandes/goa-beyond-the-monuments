"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, Menu, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Container } from "@/components/ui/Container";
import { useLibrary } from "@/lib/library";

const PRIMARY_NAV = [
  { href: "/explore", label: "Explore" },
  { href: "/monuments", label: "Monuments" },
  { href: "/timelines", label: "Timelines" },
  { href: "/architecture", label: "Architecture" },
  { href: "/stories", label: "Stories" },
  { href: "/perspectives", label: "Perspectives" },
  { href: "/assistant", label: "Assistant" },
] as const;

function openSearch() {
  window.dispatchEvent(new Event("atlas:open"));
}

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const { bookmarks } = useLibrary();

  // Close the mobile drawer when the route changes (React's recommended
  // "adjust state during render" pattern instead of an effect).
  const [previousPathname, setPreviousPathname] = useState(pathname);
  if (pathname !== previousPathname) {
    setPreviousPathname(pathname);
    setMobileOpen(false);
  }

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

  useEffect(() => {
    function onScroll() {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(scrollable > 0 ? Math.min(100, (window.scrollY / scrollable) * 100) : 0);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-paper/95 backdrop-blur-md">
      <Container className="flex h-[4.5rem] items-center justify-between gap-5">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="group flex items-center gap-3"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-forest/25 bg-forest font-serif text-xl font-semibold text-brass transition-colors group-hover:bg-forest-deep">
            G
          </span>
          <span className="flex flex-col">
            <span className="font-serif text-[1.15rem] font-semibold leading-none tracking-[0.01em] text-forest transition-colors group-hover:text-terracotta sm:text-[1.3rem]">
              <span className="sm:hidden">GOA</span>
              <span className="hidden sm:inline">GOA: BEYOND THE MONUMENTS</span>
            </span>
            <span className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.24em] text-ink-muted sm:text-[9px]">
              <span className="sm:hidden">Beyond the monuments · Est. 2026</span>
              <span className="hidden sm:inline">Digital Heritage Archive · Est. 2026</span>
            </span>
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-5 xl:flex">
          {PRIMARY_NAV.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative py-1 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
                  active
                    ? "text-forest after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:bg-terracotta"
                    : "text-ink-muted hover:text-terracotta"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/sources"
            aria-current={pathname === "/sources" ? "page" : undefined}
            className={`border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
              pathname === "/sources"
                ? "border-forest bg-forest text-paper"
                : "border-forest/25 text-forest hover:border-forest hover:bg-forest hover:text-paper"
            }`}
          >
            Sources
          </Link>
          <Link
            href="/library"
            aria-current={pathname === "/library" ? "page" : undefined}
            className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
              pathname === "/library"
                ? "border-terracotta bg-terracotta text-paper"
                : "border-terracotta/35 text-terracotta hover:border-terracotta hover:bg-terracotta hover:text-paper"
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
            Library
            {bookmarks.length > 0 ? (
              <span
                aria-label={`${bookmarks.length} saved`}
                className={`inline-flex min-w-5 items-center justify-center px-1 font-mono text-[9px] ${
                  pathname === "/library" ? "bg-paper/25 text-paper" : "bg-terracotta/15 text-terracotta"
                }`}
              >
                {bookmarks.length}
              </span>
            ) : null}
          </Link>
          <button
            type="button"
            onClick={openSearch}
            aria-label="Search the archive (Command K)"
            className="inline-flex items-center gap-2 border border-hairline bg-shell px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-muted transition-colors hover:border-forest hover:text-forest"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden 2xl:inline">Search</span>
            <kbd className="hidden border border-hairline bg-paper px-1 text-[9px] 2xl:inline">
              ⌘K
            </kbd>
          </button>
        </nav>

        <div className="flex items-center gap-2 xl:hidden">
          <button
            type="button"
            onClick={openSearch}
            aria-label="Search the archive"
            className="inline-flex h-10 w-10 items-center justify-center border border-hairline bg-shell text-ink transition-colors hover:border-forest hover:text-forest"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-10 w-10 items-center justify-center border border-hairline bg-shell text-ink transition-colors hover:border-forest"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </Container>

      <div
        className="h-[2px] bg-transparent"
        role="presentation"
        aria-hidden="true"
      >
        <div
          className="h-full bg-gradient-to-r from-terracotta via-gold to-forest transition-[width] duration-150"
          style={{ width: `${progress}%` }}
        />
      </div>

      {mobileOpen ? (
        <div
          id="mobile-navigation-drawer"
          className="fixed inset-x-0 top-[4.5rem] z-40 h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-hairline bg-paper xl:hidden"
        >
          <Container className="flex flex-col gap-6 py-8">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openSearch();
              }}
              className="flex items-center justify-between border border-hairline bg-shell px-4 py-3 text-left"
            >
              <span className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                <Search className="h-4 w-4" aria-hidden="true" />
                Search the whole archive
              </span>
              <kbd className="border border-hairline bg-paper px-1.5 py-0.5 font-mono text-[9px] text-ink-muted">
                ⌘K
              </kbd>
            </button>

            <nav aria-label="Mobile navigation" className="flex flex-col">
              {PRIMARY_NAV.map((item, index) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className="group flex items-baseline gap-4 border-b border-hairline py-4"
                  >
                    <span className="font-mono text-[10px] text-terracotta">
                      0{index + 1}
                    </span>
                    <span
                      className={`font-serif text-2xl font-semibold ${
                        active ? "text-terracotta" : "text-ink group-hover:text-terracotta"
                      }`}
                    >
                      {item.label}
                    </span>
                  </Link>
                );
              })}
            </nav>

            <div className="grid grid-cols-2 gap-3">
              {[
                { href: "/sources", label: "Sources & Archives" },
                { href: "/library", label: "Your Library" },
                { href: "/about", label: "About & Method" },
                { href: "/admin", label: "Editorial CMS" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="border border-hairline bg-shell px-3 py-3 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-muted hover:border-forest hover:text-forest"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <p className="font-mono text-[9px] uppercase leading-relaxed tracking-[0.14em] text-ink-muted/70">
              15.49° N · 73.91° E — Goa, India
              <br />
              Evidence before eloquence.
            </p>
          </Container>
        </div>
      ) : null}
    </header>
  );
}
