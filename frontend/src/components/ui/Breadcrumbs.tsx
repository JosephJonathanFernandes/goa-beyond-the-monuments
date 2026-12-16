import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { absoluteUrl } from "@/lib/site";

export interface Crumb {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: Crumb[];
  tone?: "light" | "dark";
  className?: string;
}

export function Breadcrumbs({ items, tone = "light", className = "" }: BreadcrumbsProps) {
  const linkClass =
    tone === "dark"
      ? "text-shell/70 transition-colors hover:text-gold"
      : "text-ink-muted transition-colors hover:text-terracotta";
  const currentClass = tone === "dark" ? "text-paper" : "text-ink";
  const sepClass = tone === "dark" ? "text-shell/35" : "text-ink-muted/50";

  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px] uppercase tracking-[0.14em]">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-2">
              {item.href && !isLast ? (
                <Link href={item.href} className={linkClass}>
                  {item.label}
                </Link>
              ) : (
                <span aria-current={isLast ? "page" : undefined} className={currentClass}>
                  {item.label}
                </span>
              )}
              {!isLast ? (
                <ChevronRight className={`h-3 w-3 ${sepClass}`} aria-hidden="true" />
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** BreadcrumbList structured data matching the visible breadcrumb trail. */
export function breadcrumbJsonLd(items: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      ...(item.href ? { item: absoluteUrl(item.href) } : {}),
    })),
  };
}
