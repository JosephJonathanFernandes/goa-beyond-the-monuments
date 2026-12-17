import type { Metadata } from "next";
import Link from "next/link";
import { ItineraryBuilder } from "@/components/monuments/ItineraryBuilder";
import { OfflineAtlas } from "@/components/monuments/OfflineAtlas";
import { LibraryClient } from "@/components/monuments/LibraryClient";
import { Breadcrumbs, breadcrumbJsonLd } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageMasthead } from "@/components/ui/PageMasthead";

export const metadata: Metadata = {
  title: "Your Library",
  description:
    "Dossiers you have saved, recently viewed, and your private research notes — stored only in this browser.",
  alternates: { canonical: "/library" },
};

const crumbs = [
  { label: "Home", href: "/" },
  { label: "Your Library" },
];

export default function LibraryPage() {
  return (
    <div>
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <PageMasthead
        index="IX"
        eyebrow="The personal atlas · This device only"
        title="Your Research Library"
        description="Everything you save, open, and annotate while reading the atlas. It lives in this browser — no account, no tracking — and stays available offline once the app is installed."
        meta={["Saved dossiers", "Recently viewed", "Private notes"]}
      />
      <div className="bg-ivory py-14">
        <Container className="flex flex-col gap-10">
          <Breadcrumbs items={crumbs} />
          <LibraryClient />
          <ItineraryBuilder />
          <OfflineAtlas />
          <p className="border border-hairline bg-paper p-5 font-mono text-xs leading-relaxed text-ink-muted">
            Looking for the shared collection instead?{" "}
            <Link href="/monuments" className="text-forest underline hover:text-terracotta">
              Browse all monument dossiers
            </Link>
            {" "}or filter the directory by saved items with the “Saved only” toggle.
          </p>
        </Container>
      </div>
    </div>
  );
}
