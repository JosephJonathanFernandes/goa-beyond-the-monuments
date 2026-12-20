import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { PageMasthead } from "@/components/ui/PageMasthead";
import { allPhotoCredits } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Photo Credits",
  description:
    "Every photograph in the atlas is freely licensed via Wikimedia Commons. Full author and licence credits for each image.",
  alternates: { canonical: "/credits" },
};

export default function CreditsPage() {
  const credits = allPhotoCredits();

  return (
    <div>
      <PageMasthead
        crumbs={[{ label: "Home", href: "/" }, { label: "Photo Credits" }]}
        index="§"
        eyebrow="Image credits · Wikimedia Commons"
        title="Photo Credits"
        description="Every photograph in this atlas is freely licensed through Wikimedia Commons. Each image carries its credit inline; this page gathers them all in one place."
        meta={[`${credits.length} credited photographs`, "CC BY / CC BY-SA", "Resized for web"]}
      />
      <div className="bg-ivory py-14">
        <Container className="flex flex-col gap-10">
          <section aria-label="Photograph credits" className="border border-hairline bg-paper">
            <ul className="divide-y divide-hairline">
              {credits.map((credit) => (
                <li key={`${credit.file}-${credit.author}`} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-5 py-4">
                  <span className="min-w-0">
                    <span className="block truncate font-serif text-lg font-semibold text-ink">{credit.caption}</span>
                    <span className="mt-0.5 block font-mono text-[11px] text-ink-muted">
                      {credit.file} · Photo by{" "}
                      <a href={credit.sourceUrl} target="_blank" rel="noreferrer" className="text-forest underline hover:text-terracotta">
                        {credit.author}
                      </a>{" "}
                      ·{" "}
                      <a href={credit.licenseUrl} target="_blank" rel="noreferrer" className="text-forest underline hover:text-terracotta">
                        {credit.license}
                      </a>
                    </span>
                  </span>
                  <a href={credit.sourceUrl} target="_blank" rel="noreferrer" className="shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] text-terracotta hover:underline">
                    View on Commons →
                  </a>
                </li>
              ))}
            </ul>
          </section>
          <p className="text-sm leading-relaxed text-ink-muted">
            Generative architectural plates remain on pages without a licensed photograph, and are
            always labelled “Measured plate · not a photograph”. Licences above permit reuse with
            attribution (and ShareAlike where stated) — see each Commons file page for the full legal text.{" "}
            <Link href="/monuments" className="text-forest underline hover:text-terracotta">
              Browse the dossiers →
            </Link>
          </p>
        </Container>
      </div>
    </div>
  );
}
