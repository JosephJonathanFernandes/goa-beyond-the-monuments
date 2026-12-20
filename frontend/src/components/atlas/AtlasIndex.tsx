"use client";

import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  BookOpen,
  Clock3,
  Compass,
  CornerDownLeft,
  Hash,
  History,
  Layers,
  MapPin,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BASELINE_MONUMENTS,
  CURATED_CLAIMS,
  CURATED_SOURCES,
  HISTORICAL_ERAS,
} from "@/lib/heritage-data";
import { formatViewedDate, useLibrary } from "@/lib/library";

type AtlasItemKind =
  | "page"
  | "monument"
  | "source"
  | "era"
  | "claim"
  | "event"
  | "element"
  | "recent"
  | "ask";

interface AtlasItem {
  id: string;
  kind: AtlasItemKind;
  label: string;
  meta: string;
  keywords: string;
  href: string;
}

const PAGES: AtlasItem[] = [
  {
    id: "page-home",
    kind: "page",
    label: "Frontispiece — Home",
    meta: "The archive, in brief",
    keywords: "home start index front page",
    href: "/",
  },
  {
    id: "page-explore",
    kind: "page",
    label: "Heritage Map",
    meta: "Eight sites on an interactive atlas",
    keywords: "map explore geography location gis",
    href: "/explore",
  },
  {
    id: "page-monuments",
    kind: "page",
    label: "Monument Dossiers",
    meta: "The full curated directory",
    keywords: "monuments directory catalogue dossiers",
    href: "/monuments",
  },
  {
    id: "page-liberation",
    kind: "page",
    label: "Goa Liberation & Struggle History",
    meta: "1946–1961 resistance, Operation Vijay, statehood",
    keywords: "liberation struggle independence operation vijay 1961 satyagraha opinion poll statehood freedom",
    href: "/liberation",
  },
  {
    id: "page-timelines",
    kind: "page",
    label: "Historical Timelines",
    meta: "Six eras, from petroglyphs to present",
    keywords: "timeline chronology eras history",
    href: "/timelines",
  },
  {
    id: "page-architecture",
    kind: "page",
    label: "Architecture & Craft",
    meta: "How Goa was built, element by element",
    keywords: "architecture craft masonry laterite basalt typology",
    href: "/architecture",
  },
  {
    id: "page-stories",
    kind: "page",
    label: "Stories & Comparisons",
    meta: "Audio essays and transformation plates",
    keywords: "stories audio immersive before after",
    href: "/stories",
  },
  {
    id: "page-perspectives",
    kind: "page",
    label: "Historical Perspectives",
    meta: "Fact, interpretation, oral memory, silence",
    keywords: "perspectives interpretation debate claims",
    href: "/perspectives",
  },
  {
    id: "page-sources",
    kind: "page",
    label: "Sources & Provenance",
    meta: "The evidence registry and bibliography",
    keywords: "sources archives bibliography evidence provenance",
    href: "/sources",
  },
  {
    id: "page-assistant",
    kind: "page",
    label: "AI Heritage Assistant",
    meta: "Citation-grounded research companion",
    keywords: "assistant ai rag ask question chat",
    href: "/assistant",
  },
  {
    id: "page-about",
    kind: "page",
    label: "About & Methodology",
    meta: "Editorial governance and principles",
    keywords: "about methodology principles workflow",
    href: "/about",
  },
  {
    id: "page-library",
    kind: "page",
    label: "Your Research Library",
    meta: "Saved dossiers, recents, and private notes",
    keywords: "library saved bookmarks recent notes personal collection",
    href: "/library",
  },
  {
    id: "page-api",
    kind: "page",
    label: "Open Data API",
    meta: "The full curated dataset as JSON and CSV",
    keywords: "api open data json csv dataset developers download research",
    href: "/api",
  },
  {
    id: "page-trails",
    kind: "page",
    label: "Field Trails",
    meta: "Derived routes by taluka, category, and era",
    keywords: "trails itinerary route walk visit plan field trip",
    href: "/trails",
  },
  {
    id: "page-materials",
    kind: "page",
    label: "Materials Index",
    meta: "Which dossiers record each building material",
    keywords: "materials laterite basalt lime shell stone index workshop",
    href: "/materials",
  },
];

const MONUMENT_ITEMS: AtlasItem[] = BASELINE_MONUMENTS.map((m) => ({
  id: `monument-${m.slug}`,
  kind: "monument",
  label: m.name,
  meta: `${m.category} • ${m.taluka} • ${m.periodLabel}`,
  keywords: `${m.region} ${m.taluka} ${m.architecturalStyle} ${m.primaryMaterials.join(" ")}`,
  href: `/monuments/${m.slug}`,
}));

const SOURCE_ITEMS: AtlasItem[] = CURATED_SOURCES.map((s) => ({
  id: `source-${s.sourceCode}`,
  kind: "source",
  label: s.title,
  meta: `${s.sourceCode} • ${s.authorOrInstitution}`,
  keywords: `${s.sourceCategory} ${s.archiveCollection}`,
  href: `/sources#src-${s.sourceCode}`,
}));

const ERA_ITEMS: AtlasItem[] = HISTORICAL_ERAS.map((era) => ({
  id: `era-${era.slug}`,
  kind: "era",
  label: era.title,
  meta: era.span,
  keywords: era.summary,
  href: `/timelines#era-${era.slug}`,
}));

const CLAIM_ITEMS: AtlasItem[] = CURATED_CLAIMS.map((claim) => {
  const monument = claim.monumentSlug
    ? BASELINE_MONUMENTS.find((m) => m.slug === claim.monumentSlug)
    : undefined;
  return {
    id: `claim-${claim.claimIdentifier}-${claim.monumentSlug ?? "corpus"}`,
    kind: "claim" as const,
    label: `${claim.claimIdentifier} — ${monument?.name ?? "Goa corpus"}`,
    meta: claim.claimText,
    keywords: `${claim.evidenceCategory} ${claim.verificationStatus} ${claim.epistemicNote} ${claim.sourceLinks.map((l) => l.sourceCode).join(" ")}`,
    href: monument ? `/monuments/${monument.slug}/evidence` : "/sources",
  };
});

const EVENT_ITEMS: AtlasItem[] = BASELINE_MONUMENTS.flatMap((monument) =>
  monument.events.map((event) => ({
    id: `event-${monument.slug}-${event.yearLabel}-${event.title}`,
    kind: "event" as const,
    label: event.title,
    meta: `${event.yearLabel} • ${monument.name}`,
    keywords: `${event.description} ${event.precision} ${monument.architecturalStyle}`,
    href: `/monuments/${monument.slug}#timeline`,
  }))
);

const ELEMENT_ITEMS: AtlasItem[] = BASELINE_MONUMENTS.flatMap((monument) =>
  monument.architecturalElements.map((element) => ({
    id: `element-${monument.slug}-${element.elementName}`,
    kind: "element" as const,
    label: element.elementName,
    meta: `${monument.name} • ${element.style}`,
    keywords: `${element.materials.join(" ")} ${element.structuralRole} ${element.description}`,
    href: `/monuments/${monument.slug}/evidence#architecture`,
  }))
);

const ALL_ITEMS = [
  ...PAGES,
  ...MONUMENT_ITEMS,
  ...SOURCE_ITEMS,
  ...ERA_ITEMS,
  ...CLAIM_ITEMS,
  ...EVENT_ITEMS,
  ...ELEMENT_ITEMS,
];

const KIND_META: Record<
  AtlasItemKind,
  { label: string; icon: typeof Search }
> = {
  page: { label: "Sections", icon: Compass },
  monument: { label: "Monuments", icon: MapPin },
  era: { label: "Eras", icon: Clock3 },
  source: { label: "Sources", icon: BookOpen },
  claim: { label: "Claims", icon: Hash },
  event: { label: "Events", icon: Clock3 },
  element: { label: "Architectural elements", icon: Layers },
  recent: { label: "Recently viewed", icon: History },
  ask: { label: "Ask", icon: Sparkles },
};

export function AtlasIndex() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const library = useLibrary();

  const recentItems: AtlasItem[] = useMemo(() => {
    const items: AtlasItem[] = [];
    for (const item of library.recent.slice(0, 3)) {
      const monument = BASELINE_MONUMENTS.find((m) => m.slug === item.slug);
      if (!monument) continue;
      items.push({
        id: `recent-${monument.slug}`,
        kind: "recent",
        label: monument.name,
        meta: `${monument.plateNumber} • viewed ${formatViewedDate(item.viewedAt)}`,
        keywords: `${monument.category} ${monument.taluka}`,
        href: `/monuments/${monument.slug}`,
      });
    }
    return items;
  }, [library.recent]);

  // Opening always lands on the first result (reset in the open handlers
  // rather than in an effect).
  const openPalette = useCallback(() => {
    setActiveIndex(0);
    setOpen(true);
  }, []);

  useEffect(() => {
    function openFromAnywhere() {
      openPalette();
    }
    function handleAtlasTrigger(event: MouseEvent) {
      const trigger = (event.target as HTMLElement | null)?.closest(
        "[data-atlas-open]"
      );
      if (trigger) {
        event.preventDefault();
        openPalette();
      }
    }
    window.addEventListener("atlas:open", openFromAnywhere);
    document.addEventListener("click", handleAtlasTrigger);
    return () => {
      window.removeEventListener("atlas:open", openFromAnywhere);
      document.removeEventListener("click", handleAtlasTrigger);
    };
  }, [openPalette]);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable;

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (open) {
          setOpen(false);
        } else {
          openPalette();
        }
        return;
      }
      if (event.key === "/" && !typing && !open) {
        event.preventDefault();
        openPalette();
      }
      if (event.key === "Escape") {
        setOpen(false);
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, openPalette]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return [
        ...recentItems,
        ...PAGES.slice(0, 5),
        ...MONUMENT_ITEMS.slice(0, 4),
        ...ERA_ITEMS.slice(0, 3),
      ];
    }
    return ALL_ITEMS.filter((item) =>
      `${item.label} ${item.meta} ${item.keywords}`.toLowerCase().includes(q)
    ).slice(0, 16);
  }, [query, recentItems]);

  const askItem: AtlasItem | null = useMemo(
    () =>
      query.trim().length > 2
        ? {
            id: "ask-assistant",
            kind: "ask" as const,
            label: `Ask the archive: “${query.trim()}”`,
            meta: "Open the citation-grounded Heritage Assistant",
            keywords: "",
            href: `/assistant?q=${encodeURIComponent(query.trim())}`,
          }
        : null,
    [query]
  );

  const rows = useMemo(
    () => (askItem ? [...results, askItem] : results),
    [askItem, results]
  );

  const grouped = useMemo(() => {
    const map = new Map<AtlasItemKind, AtlasItem[]>();
    rows.forEach((item) => {
      const list = map.get(item.kind) ?? [];
      list.push(item);
      map.set(item.kind, list);
    });
    return Array.from(map.entries());
  }, [rows]);

  function select(item: AtlasItem) {
    setOpen(false);
    setQuery("");
    router.push(item.href);
  }

  function handleInputKey(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => Math.min(rows.length - 1, prev + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => Math.max(0, prev - 1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const item = rows[activeIndex];
      if (item) select(item);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  }

  useEffect(() => {
    const node = listRef.current?.querySelector<HTMLElement>(
      `[data-atlas-index="${activeIndex}"]`
    );
    node?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  if (!open) return null;

  let runningIndex = -1;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[8vh] sm:pt-[12vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Atlas index — search the whole archive"
    >
      <button
        type="button"
        aria-label="Close search"
        onClick={() => setOpen(false)}
        className="absolute inset-0 cursor-default bg-forest-void/70 backdrop-blur-[3px]"
        tabIndex={-1}
      />

      <div className="animate-rise relative w-full max-w-2xl overflow-hidden border border-gold/40 bg-paper shadow-[0_40px_120px_-30px_rgba(5,18,12,0.9)]">
        <div className="flex items-center gap-3 border-b border-hairline bg-shell px-4 py-4 sm:px-5">
          <Search className="h-5 w-5 shrink-0 text-terracotta" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleInputKey}
            role="combobox"
            aria-expanded="true"
            aria-controls="atlas-results"
            aria-autocomplete="list"
            placeholder="Search monuments, claims, events, elements, eras…"
            className="w-full bg-transparent font-serif text-xl text-ink outline-none placeholder:text-ink-muted/70 sm:text-2xl"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="hidden shrink-0 items-center gap-1 border border-hairline bg-paper px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-ink-muted hover:border-forest hover:text-forest sm:inline-flex"
          >
            Esc <X className="h-3 w-3" aria-hidden="true" />
          </button>
        </div>

        <div
          ref={listRef}
          id="atlas-results"
          role="listbox"
          aria-label="Search results"
          className="no-scrollbar max-h-[55vh] overflow-y-auto py-2"
        >
          {rows.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="font-serif text-2xl text-ink">Nothing catalogued under that name.</p>
              <p className="mt-2 text-sm text-ink-muted">
                Try a monument, a taluka, an era, or a source code such as{" "}
                <span className="font-mono text-terracotta">SRC-ASI-GOA</span>.
              </p>
            </div>
          ) : (
            grouped.map(([kind, items]) => (
              <div key={kind} className="mb-1.5">
                <p className="px-5 pb-1 pt-3 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted/80">
                  {KIND_META[kind].label}
                </p>
                {items.map((item) => {
                  runningIndex += 1;
                  const index = runningIndex;
                  const selected = index === activeIndex;
                  const Icon = KIND_META[item.kind].icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      data-atlas-index={index}
                      onClick={() => select(item)}
                      onMouseEnter={() => setActiveIndex(index)}
                      className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors sm:px-5 ${
                        selected ? "bg-forest text-paper" : "text-ink hover:bg-linen/60"
                      }`}
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center border ${
                          selected
                            ? "border-gold/60 text-gold"
                            : "border-hairline text-terracotta"
                        }`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-serif text-lg font-semibold leading-tight">
                          {item.label}
                        </span>
                        <span
                          className={`mt-0.5 block truncate font-mono text-[10px] uppercase tracking-[0.1em] ${
                            selected ? "text-ivory/70" : "text-ink-muted"
                          }`}
                        >
                          {item.meta}
                        </span>
                      </span>
                      <ArrowUpRight
                        className={`h-4 w-4 shrink-0 ${
                          selected ? "text-gold" : "text-ink-muted/60"
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline bg-shell px-4 py-3 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted sm:px-5">
          <span className="inline-flex items-center gap-2">
            <CornerDownLeft className="h-3.5 w-3.5" aria-hidden="true" /> Open
            <span className="mx-1 text-hairline">/</span>
            <Hash className="h-3.5 w-3.5" aria-hidden="true" /> Search
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-forest" aria-hidden="true" />
            {ALL_ITEMS.length} indexed records — every one sourced
          </span>
        </div>
      </div>
    </div>
  );
}

export function openAtlasIndex() {
  window.dispatchEvent(new Event("atlas:open"));
}
