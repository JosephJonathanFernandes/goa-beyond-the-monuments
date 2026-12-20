import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { BASELINE_MONUMENTS } from "@/lib/heritage-data";
import { absoluteUrl } from "@/lib/site";

const STATIC_ROUTES: Array<{
  path: string;
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
}> = [
  { path: "/", priority: 1, changeFrequency: "monthly" },
  { path: "/monuments", priority: 0.9, changeFrequency: "monthly" },
  { path: "/liberation", priority: 0.9, changeFrequency: "monthly" },
  { path: "/explore", priority: 0.9, changeFrequency: "monthly" },
  { path: "/timelines", priority: 0.7, changeFrequency: "yearly" },
  { path: "/architecture", priority: 0.7, changeFrequency: "yearly" },
  { path: "/stories", priority: 0.7, changeFrequency: "yearly" },
  { path: "/perspectives", priority: 0.7, changeFrequency: "yearly" },
  { path: "/sources", priority: 0.7, changeFrequency: "yearly" },
  { path: "/assistant", priority: 0.6, changeFrequency: "yearly" },
  { path: "/about", priority: 0.6, changeFrequency: "yearly" },
  { path: "/library", priority: 0.4, changeFrequency: "monthly" },
  { path: "/api", priority: 0.5, changeFrequency: "monthly" },
  { path: "/trails", priority: 0.7, changeFrequency: "monthly" },
  { path: "/materials", priority: 0.6, changeFrequency: "monthly" },
  { path: "/credits", priority: 0.4, changeFrequency: "yearly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("max");

  const lastModified = new Date();

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: absoluteUrl(route.path),
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const dossierEntries: MetadataRoute.Sitemap = BASELINE_MONUMENTS.flatMap(
    (monument) => [
    {
      url: absoluteUrl(`/monuments/${monument.slug}`),
      lastModified,
      changeFrequency: "yearly" as const,
      priority: 0.8,
    },
    {
      url: absoluteUrl(`/monuments/${monument.slug}/evidence`),
      lastModified,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    },
    ]
  );

  return [...staticEntries, ...dossierEntries];
}
