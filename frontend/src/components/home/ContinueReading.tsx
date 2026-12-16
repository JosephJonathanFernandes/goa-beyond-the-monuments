"use client";

import Link from "next/link";
import { ArrowRight, Clock3 } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { BASELINE_MONUMENTS } from "@/lib/heritage-data";
import { formatViewedDate, useLibrary } from "@/lib/library";

/** "Continue reading" strip on the frontispiece; renders only with history. */
export function ContinueReading() {
  const { recent } = useLibrary();
  if (recent.length === 0) return null;

  const items = recent
    .slice(0, 3)
    .map((item) => ({
      viewedAt: item.viewedAt,
      monument: BASELINE_MONUMENTS.find((m) => m.slug === item.slug),
    }))
    .filter((item): item is { viewedAt: number; monument: (typeof BASELINE_MONUMENTS)[number] } =>
      Boolean(item.monument)
    );
  if (items.length === 0) return null;

  return (
    <section aria-label="Continue reading" className="border-b border-hairline bg-paper py-8">
      <Container>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-terracotta">
            <Clock3 className="h-4 w-4" aria-hidden="true" />
            Continue reading
          </p>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {items.map(({ monument, viewedAt }) => (
              <li key={monument.slug}>
                <Link
                  href={`/monuments/${monument.slug}`}
                  className="group inline-flex items-baseline gap-2"
                >
                  <span className="font-serif text-lg font-semibold text-ink group-hover:text-terracotta group-hover:underline">
                    {monument.name}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-muted">
                    viewed {formatViewedDate(viewedAt)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/library"
            className="ml-auto inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-forest hover:text-terracotta"
          >
            Your library
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </Container>
    </section>
  );
}
