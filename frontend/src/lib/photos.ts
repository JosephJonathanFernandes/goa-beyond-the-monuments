/**
 * Freely licensed photography from Wikimedia Commons.
 * Every entry records its author, licence, and source page so the credit
 * shown beside each image is complete and verifiable. Images are served
 * through Commons' Special:FilePath thumbnailer at a web-friendly width.
 */

export interface PhotoCredit {
  /** Wikimedia Commons file name. */
  file: string;
  /** Photographer / author as credited on Commons. */
  author: string;
  /** Licence short name, e.g. "CC BY-SA 4.0". */
  license: string;
  /** Licence deed URL. */
  licenseUrl: string;
  /** Commons file page. */
  sourceUrl: string;
  /** What the photograph shows (also used as alt text). */
  caption: string;
}

function commonsUrl(file: string, width = 1200): string {
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=${width}`;
}

const CC_BY_4 = {
  license: "CC BY 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
};
const CC_BY_SA_3 = {
  license: "CC BY-SA 3.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
};
const CC_BY_SA_4 = {
  license: "CC BY-SA 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
};

/**
 * One credited photograph per monument slug.
 * Omitted slugs keep the measured generative plate instead of a photograph.
 */
export const MONUMENT_PHOTOS: Record<string, PhotoCredit> = {
  "tambdi-surla-mahadeva-temple": {
    file: "Mahadev Temple at Tambdi Surla.jpg",
    author: "Prajakt Kamulkar",
    ...CC_BY_SA_4,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Mahadev_Temple_at_Tambdi_Surla.jpg",
    caption: "The Mahadeva temple at Tambdi Surla in its forested Sanguem valley.",
  },
  "basilica-of-bom-jesus": {
    file: "Church of St. Francis Xavier, old goa.JPG",
    author: "Sandeepsea",
    ...CC_BY_SA_3,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Church_of_St._Francis_Xavier,_old_goa.JPG",
    caption: "The Basilica of Bom Jesus in Old Goa, housing the remains of St Francis Xavier.",
  },
  "fort-aguada": {
    file: "Aguada Lighthouse in Aguada Fort Goa.jpg",
    author: "Amit Roy",
    ...CC_BY_SA_4,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Aguada_Lighthouse_in_Aguada_Fort_Goa.jpg",
    caption: "The lighthouse above Fort Aguada on the Sinquerim headland.",
  },
  "chandor-chandrapura-landscape": {
    file: "Chandore, Excavated Site.jpg",
    author: "Hemant192",
    ...CC_BY_SA_3,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Chandore,_Excavated_Site.jpg",
    caption: "The excavated site at Chandor (Chandrapura) on the Kushavati river.",
  },
  "safa-shahouri-masjid": {
    file: "Safa Masjid (ASI monument number N-GA-12).jpg",
    author: "Sonaly.km",
    ...CC_BY_SA_3,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Safa_Masjid_(ASI_monument_number_N-GA-12).jpg",
    caption: "Safa Masjid at Ponda, the 1560 Adil Shahi mosque and its tank garden.",
  },
  "usgalimal-rock-engravings": {
    file: "Usgal2.jpg",
    author: "Nijgoykar",
    ...CC_BY_SA_3,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Usgal2.jpg",
    caption: "Petroglyphs incised into the laterite shelf at Usgalimal.",
  },
  "reis-magos-fort": {
    file: "Reis Magos Fort in Goa.jpg",
    author: "Amarender Jannu",
    ...CC_BY_SA_4,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Reis_Magos_Fort_in_Goa.jpg",
    caption: "Reis Magos Fort above the Mandovi narrows at Verem.",
  },
  "se-cathedral-old-goa": {
    file: "Old Goa, Se Cathedral 2.jpg",
    author: "Vyacheslav Argenberg",
    ...CC_BY_4,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Old_Goa,_Se_Cathedral_2.jpg",
    caption: "Sé Cathedral in Old Goa, the largest church in Asia when built.",
  },
};

/** Photography used on the liberation history page. */
export const LIBERATION_PHOTOS: PhotoCredit[] = [
  {
    file: "Aguada Lighthouse in Aguada Fort Goa.jpg",
    author: "Amit Roy",
    ...CC_BY_SA_4,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Aguada_Lighthouse_in_Aguada_Fort_Goa.jpg",
    caption: "Fort Aguada guarded the Mandovi mouth; December 1961 ended Portuguese control of the estuary defences.",
  },
  {
    file: "Reis Magos Fort in Goa.jpg",
    author: "Amarender Jannu",
    ...CC_BY_SA_4,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Reis_Magos_Fort_in_Goa.jpg",
    caption: "Reis Magos Fort paired with Aguada across the Mandovi narrows.",
  },
];

export function photoUrl(credit: PhotoCredit, width = 1200): string {
  return commonsUrl(credit.file, width);
}

export function allPhotoCredits(): PhotoCredit[] {
  const seen = new Set<string>();
  const credits: PhotoCredit[] = [];
  for (const credit of [...Object.values(MONUMENT_PHOTOS), ...LIBERATION_PHOTOS]) {
    const key = `${credit.file}|${credit.author}`;
    if (!seen.has(key)) {
      seen.add(key);
      credits.push(credit);
    }
  }
  return credits;
}
