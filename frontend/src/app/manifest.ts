import type { MetadataRoute } from "next";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} — Digital Heritage Atlas`,
    short_name: "Goa Atlas",
    description: `${SITE_TAGLINE} ${SITE_DESCRIPTION}`,
    start_url: "/",
    display: "standalone",
    background_color: "#f3eee2",
    theme_color: "#0a1f17",
    categories: ["education", "travel", "reference"],
    icons: [
      {
        src: "/icon.svg",
        type: "image/svg+xml",
        sizes: "any",
        purpose: "any",
      },
      {
        src: "/icon-192.png",
        type: "image/png",
        sizes: "192x192",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        type: "image/png",
        sizes: "512x512",
        purpose: "any",
      },
    ],
  };
}
