/**
 * Central site configuration. Everything that needs a canonical origin
 * (metadata, sitemap, robots, structured data, share links) reads from here.
 *
 * Override the origin for a deployment with NEXT_PUBLIC_SITE_URL, e.g.
 *   NEXT_PUBLIC_SITE_URL="https://example.org"
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://goabeyondthemonuments.org"
).replace(/\/$/, "");

export const SITE_NAME = "GOA: BEYOND THE MONUMENTS";

export const SITE_TAGLINE = "Every monument has more than one story.";

export const SITE_DESCRIPTION =
  "An evidence-based digital heritage atlas of Goa — monuments, eras, sources, and the gaps between them. Every claim is labelled and sourced; nothing is fabricated.";

export const SITE_KEYWORDS = [
  "Goa heritage",
  "Goan monuments",
  "Indian history",
  "architectural history",
  "digital archive",
  "evidence-based history",
  "Tambdi Surla",
  "Old Goa",
  "laterite architecture",
] as const;

/** Absolute URL helper for canonical links, structured data, and shares. */
export function absoluteUrl(path = "/"): string {
  if (path.startsWith("http")) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
