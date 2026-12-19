"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, Home, Landmark, Map, Search } from "lucide-react";
import { useLibrary } from "@/lib/library";

const ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/explore", label: "Map", icon: Map },
  { href: "/monuments", label: "Dossiers", icon: Landmark },
  { href: "/library", label: "Library", icon: Bookmark },
] as const;

/**
 * Thumb-reach navigation for small screens. The desktop header drawer
 * remains available above md; this bar covers phones where the hamburger
 * menu is one reach too far.
 */
export function MobileBottomNav() {
  const pathname = usePathname();
  const { bookmarks } = useLibrary();

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-hairline bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md print:hidden md:hidden"
    >
      <div className="grid grid-cols-5">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`relative flex min-h-14 flex-col items-center justify-center gap-0.5 py-2 transition-colors ${
                active ? "text-terracotta" : "text-ink-muted hover:text-forest"
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="font-mono text-[9px] uppercase tracking-[0.12em]">
                {item.label}
              </span>
              {item.href === "/library" && bookmarks.length > 0 ? (
                <span
                  aria-label={`${bookmarks.length} saved dossiers`}
                  className="absolute right-[calc(50%-1.4rem)] top-1 inline-flex min-w-5 items-center justify-center bg-terracotta px-1 font-mono text-[9px] font-semibold text-paper"
                >
                  {bookmarks.length}
                </span>
              ) : null}
              {active ? (
                <span aria-hidden="true" className="absolute inset-x-6 top-0 h-0.5 bg-terracotta" />
              ) : null}
            </Link>
          );
        })}

        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event("atlas:open"))}
          aria-label="Search the archive"
          className="flex min-h-14 flex-col items-center justify-center gap-0.5 py-2 text-ink-muted transition-colors hover:text-forest"
        >
          <Search className="h-5 w-5" aria-hidden="true" />
          <span className="font-mono text-[9px] uppercase tracking-[0.12em]">Search</span>
        </button>
      </div>
    </nav>
  );
}
