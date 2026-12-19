import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter, JetBrains_Mono } from "next/font/google";
import { AtlasIndex } from "@/components/atlas/AtlasIndex";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { ReaderPrefsApplier } from "@/components/ui/ReaderPrefs";
import { ServiceWorkerRegister } from "@/components/layout/ServiceWorkerRegister";
import { ShortcutsHelp } from "@/components/layout/ShortcutsHelp";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  SITE_DESCRIPTION,
  SITE_KEYWORDS,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
} from "@/lib/site";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0a1f17",
  colorScheme: "light",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "GOA: BEYOND THE MONUMENTS — Digital Heritage Atlas",
    template: "%s | GOA: BEYOND THE MONUMENTS",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [...SITE_KEYWORDS],
  alternates: {
    types: {
      "application/rss+xml": [
        { url: "/feed.xml", title: `${SITE_NAME} — Atlas records` },
      ],
    },
  },
  icons: {
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "GOA: BEYOND THE MONUMENTS",
    description:
      "An evidence-based digital heritage atlas of Goa — monuments, eras, sources, and the gaps between them.",
    siteName: SITE_NAME,
    type: "website",
    locale: "en_IN",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "GOA: BEYOND THE MONUMENTS",
    description:
      "An evidence-based digital heritage atlas of Goa — monuments, eras, sources, and the gaps between them.",
  },
};

const SITE_JSON_LD = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    alternateName: "Goa Heritage Atlas",
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    inLanguage: "en-IN",
    slogan: SITE_TAGLINE,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/monuments?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    description:
      "An independent, evidence-based digital heritage archive for Goa, India.",
    areaServed: {
      "@type": "Place",
      name: "Goa, India",
    },
    knowsAbout: [
      "Goan architectural history",
      "Indian heritage conservation",
      "laterite architecture",
      "colonial-era monuments",
      "historical source criticism",
    ],
  },
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${cormorant.variable} ${inter.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <head>
        {/* Explicit RSS discovery: metadata alternate types are overridden
            wherever a page defines its own alternates.canonical, so the
            feed link is emitted directly to survive route-level merging. */}
        <link
          rel="alternate"
          type="application/rss+xml"
          title={`${SITE_NAME} — Atlas records`}
          href="/feed.xml"
        />
      </head>
      <body className="flex min-h-full flex-col bg-ivory text-ink">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-forest focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:uppercase focus:tracking-wider focus:text-paper"
        >
          Skip to main content
        </a>
        <SiteHeader />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <MobileBottomNav />
        <AtlasIndex />
        <ReaderPrefsApplier />
        <ShortcutsHelp />
        <ServiceWorkerRegister />
        <JsonLd data={SITE_JSON_LD} />
      </body>
    </html>
  );
}
