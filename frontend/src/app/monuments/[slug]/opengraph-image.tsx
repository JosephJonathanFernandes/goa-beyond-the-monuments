import { BASELINE_MONUMENTS } from "@/lib/heritage-data";
import { OG_ALT, OG_SIZE, renderOgImage } from "@/lib/og-image";

export const alt = OG_ALT;
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function MonumentOpengraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const monument = BASELINE_MONUMENTS.find((m) => m.slug === slug);
  const name = monument?.name ?? "Monument Dossier";
  const titleSize = name.length > 26 ? 62 : name.length > 18 ? 76 : 96;

  return renderOgImage({
    kicker: monument
      ? `${monument.plateNumber} · ${monument.category} · ${monument.taluka} Taluka`
      : "Monument Dossier",
    titleTop: name,
    titleBottom: "",
    titleSize,
    subtitle: monument
      ? monument.summary
      : "An evidence-based digital heritage atlas of Goa.",
    footerLeft: "Evidence before eloquence",
    footerRight: monument?.region ?? "Goa, India",
  });
}
