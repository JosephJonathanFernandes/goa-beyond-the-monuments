import {
  BASELINE_MONUMENTS,
  CURATED_CLAIMS,
} from "@/lib/heritage-data";
import { SITE_DESCRIPTION, SITE_NAME, absoluteUrl } from "@/lib/site";

/**
 * RSS feed of atlas records. Item dates come from the claims registry's
 * last-reviewed dates (never the current time), so the feed only changes
 * when the underlying record does.
 */

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function latestReviewFor(monumentSlug: string): string {
  const dates = CURATED_CLAIMS.filter(
    (claim) => claim.monumentSlug === monumentSlug
  ).map((claim) => claim.lastReviewedDate);
  return dates.sort().at(-1) ?? CURATED_CLAIMS[0].lastReviewedDate;
}

function rfc822(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00Z`).toUTCString();
}

export function GET() {
  const latest = [...CURATED_CLAIMS.map((c) => c.lastReviewedDate)].sort().at(-1);

  const items = BASELINE_MONUMENTS.map((monument) => {
    const url = absoluteUrl(`/monuments/${monument.slug}`);
    return [
      "    <item>",
      `      <title>${escapeXml(monument.name)}</title>`,
      `      <link>${escapeXml(url)}</link>`,
      `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
      `      <pubDate>${rfc822(latestReviewFor(monument.slug))}</pubDate>`,
      `      <category>${escapeXml(monument.category)}</category>`,
      `      <description>${escapeXml(monument.summary)}</description>`,
      "    </item>",
    ].join("\n");
  });

  const liberationReview = CURATED_CLAIMS.filter(
    (claim) => claim.claimIdentifier.startsWith("LIB-") || claim.claimIdentifier.startsWith("GAP-LIB-")
  )
    .map((claim) => claim.lastReviewedDate)
    .sort()
    .at(-1);
  const liberationItem = liberationReview
    ? [
        "    <item>",
        "      <title>Goa Liberation &amp; Struggle History</title>",
        `      <link>${escapeXml(absoluteUrl("/liberation"))}</link>`,
        `      <guid isPermaLink="true">${escapeXml(absoluteUrl("/liberation"))}</guid>`,
        `      <pubDate>${rfc822(liberationReview)}</pubDate>`,
        "      <category>History</category>",
        "      <description>An evidence-led account of Goan resistance from 1946, the 1955 satyagraha crossings, Operation Vijay in December 1961, and the legal and political path to statehood.</description>",
        "    </item>",
      ].join("\n")
    : null;

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeXml(SITE_NAME)}</title>`,
    `    <link>${escapeXml(absoluteUrl("/"))}</link>`,
    `    <atom:link href="${escapeXml(absoluteUrl("/feed.xml"))}" rel="self" type="application/rss+xml" />`,
    `    <description>${escapeXml(SITE_DESCRIPTION)}</description>`,
    "    <language>en-IN</language>",
    ...(latest ? [`    <lastBuildDate>${rfc822(latest)}</lastBuildDate>`] : []),
    ...(liberationItem ? [liberationItem] : []),
    ...items,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
