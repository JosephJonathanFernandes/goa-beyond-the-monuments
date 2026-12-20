export type VerificationStatus =
  | "verified"
  | "scholarly_interpretation"
  | "oral_tradition"
  | "evidence_gap"
  | "placeholder_pending";

export type EvidenceCategoryId =
  | "primary_source"
  | "archaeological_evidence"
  | "academic_publication"
  | "government_documentation"
  | "museum_institutional"
  | "oral_history"
  | "secondary_source";

export interface CuratedSource {
  sourceCode: string;
  title: string;
  authorOrInstitution: string;
  publicationDate: string;
  sourceCategory: EvidenceCategoryId;
  urlOrArchiveRef: string;
  archiveCollection: string;
  licenseOrRights: string;
  colonialContextNote?: string;
}

export interface MonumentEventItem {
  eraSlug: string;
  title: string;
  yearLabel: string;
  precision: "exact" | "circa" | "century" | "disputed" | "unknown";
  description: string;
}

export interface MonumentClaimItem {
  claimIdentifier: string;
  claimText: string;
  evidenceCategory: EvidenceCategoryId;
  verificationStatus: VerificationStatus;
  epistemicNote: string;
  sourceCodes: string[];
}

export interface ArchitecturalElementItem {
  elementName: string;
  style: string;
  materials: string[];
  structuralRole: string;
  description: string;
  annotationX: number;
  annotationY: number;
}

export interface MonumentRelationItem {
  relatedSlug: string;
  relatedName: string;
  relationshipType: string;
  description: string;
}

export interface BaselineMonument {
  slug: string;
  plateNumber: string;
  name: string;
  region: string;
  taluka: string;
  category: "Temple" | "Church" | "Fort" | "Archaeological Site" | "Mosque";
  eraTag: "Prehistoric" | "Early Historic" | "Kadamba" | "Adil Shahi" | "Estado da Índia";
  significanceTags: string[];
  periodLabel: string;
  architecturalStyle: string;
  primaryMaterials: string[];
  latitude: number;
  longitude: number;
  summary: string;
  historicalContext: string;
  culturalSignificance: string;
  religiousSocialContext: string;
  historicalTransformations: string;
  conservationStatus: string;
  knownResearchGaps: string;
  verificationStatus: VerificationStatus;
  citationStatus: string;
  archivalVisualLabel: string;
  coordinatesLabel: string;
  events: MonumentEventItem[];
  architecturalElements: ArchitecturalElementItem[];
  claims: MonumentClaimItem[];
  relatedMonuments: MonumentRelationItem[];
}

export interface ArchitecturalTypologyStudy {
  id: string;
  plate: string;
  variant: "temple" | "basilica" | "fort" | "excavation" | "house";
  title: string;
  eraSummary: string;
  materialsSummary: string;
  overview: string;
  elements: ArchitecturalElementItem[];
}

export interface HistoricalEra {
  slug: string;
  span: string;
  title: string;
  summary: string;
  evidenceNote: string;
  status: VerificationStatus;
}

export interface PerspectiveTabItem {
  id: "established" | "interpretations" | "gaps";
  label: string;
  eyebrow: string;
  claimIdentifier: string;
  status: VerificationStatus;
  headline: string;
  body: string;
  evidenceNote: string;
}

export interface ClaimSourceLink {
  sourceCode: string;
  relation: "supports" | "conflicts" | "contextualizes";
  pageReference?: string | null;
}

export interface FullClaimRecord {
  claimIdentifier: string;
  monumentSlug?: string;
  claimText: string;
  evidenceCategory: EvidenceCategoryId;
  verificationStatus: VerificationStatus;
  epistemicNote: string;
  lastReviewedDate: string;
  sourceLinks: ClaimSourceLink[];
}

export interface PerspectiveClaimLink {
  interpretationLabel: string;
  claimIdentifier: string;
}

export interface PerspectiveDossier {
  slug: string;
  title: string;
  subjectSummary: string;
  establishedFacts: string;
  openQuestions: string;
  claimLinks: PerspectiveClaimLink[];
}

export interface RelationshipEdge {
  sourceSlug: string;
  targetSlug: string;
  relationshipType: string;
  description: string;
  evidenceClaimIdentifier?: string;
}

export interface BeforeAfterComparison {
  id: string;
  monumentSlug: string;
  title: string;
  variant: "basilica_plaster" | "cathedral_towers" | "reis_magos_reuse";
  beforeLabel: string;
  afterLabel: string;
  historicalChangeSummary: string;
  verificationStatus: VerificationStatus;
  sourceCodes: string[];
}

export interface AudioStoryChapter {
  slug: string;
  eyebrow: string;
  title: string;
  regionFocus: string;
  durationLabel: string;
  verificationStatus: VerificationStatus;
  summary: string;
  transcript: string[];
  relatedMonumentSlugs: string[];
  sourceCodes: string[];
}

export interface UnknownGoaTheme {
  slug: string;
  eyebrow: string;
  title: string;
  regionFocus: string;
  summary: string;
  whyItMatters: string;
  status: VerificationStatus;
}

export interface EvidenceCategoryDef {
  id: EvidenceCategoryId;
  label: string;
  description: string;
  cautionNote: string;
}

export const CURATED_SOURCES: CuratedSource[] = [
  {
    sourceCode: "SRC-UNESCO-234",
    title: "Churches and Convents of Goa (World Heritage List No. 234)",
    authorOrInstitution: "UNESCO World Heritage Centre",
    publicationDate: "1986",
    sourceCategory: "government_documentation",
    urlOrArchiveRef: "https://whc.unesco.org/en/list/234/",
    archiveCollection: "UNESCO World Heritage Inventory",
    licenseOrRights: "Public Institutional Reference",
  },
  {
    sourceCode: "SRC-ASI-GOA",
    title: "Centrally Protected Monuments — Goa Circle",
    authorOrInstitution: "Archaeological Survey of India (ASI)",
    publicationDate: "Ongoing Official Registry",
    sourceCategory: "government_documentation",
    urlOrArchiveRef: "ASI Goa Circle Official Monument List",
    archiveCollection: "Archaeological Survey of India",
    licenseOrRights: "Government of India Public Record",
  },
  {
    sourceCode: "SRC-GOA-ARCH",
    title: "Protected Monuments & Archaeological Sites Registry",
    authorOrInstitution: "Directorate of Archives and Archaeology, Government of Goa",
    publicationDate: "Ongoing Official Registry",
    sourceCategory: "government_documentation",
    urlOrArchiveRef: "Directorate of Archives and Archaeology, Panaji",
    archiveCollection: "Goa State Archaeology Registry",
    licenseOrRights: "Government of Goa Public Record",
  },
  {
    sourceCode: "SRC-GAZ-1979",
    title: "Gazetteer of the Union Territory Goa, Daman and Diu — Part I: Goa",
    authorOrInstitution: "V. T. Gune (ed.), Gazetteer Department, Government of Goa, Daman and Diu",
    publicationDate: "1979",
    sourceCategory: "government_documentation",
    urlOrArchiveRef: "Panaji Gazetteer Department Edition (1979)",
    archiveCollection: "Goa State Central Library / Gazetteer Collection",
    licenseOrRights: "Reference Citation Only",
    colonialContextNote: "Synthesizes administrative and historical surveys post-1961.",
  },
  {
    sourceCode: "SRC-DESOUZA-1979",
    title: "Medieval Goa: A Socio-Economic History",
    authorOrInstitution: "Teotónio R. de Souza",
    publicationDate: "1979",
    sourceCategory: "academic_publication",
    urlOrArchiveRef: "Concept Publishing Company, New Delhi",
    archiveCollection: "Academic Monograph",
    licenseOrRights: "Scholarly Citation",
    colonialContextNote:
      "Critically examines Portuguese archival sources alongside village comunidade institutions.",
  },
  {
    sourceCode: "SRC-MORAES-1931",
    title: "The Kadamba Kula: A History of Ancient and Mediaeval Karnataka",
    authorOrInstitution: "George M. Moraes",
    publicationDate: "1931",
    sourceCategory: "academic_publication",
    urlOrArchiveRef: "B. X. Furtado & Sons, Bombay",
    archiveCollection: "Epigraphic & Historical Monograph",
    licenseOrRights: "Scholarly Citation",
    colonialContextNote:
      "Early 20th-century epigraphic synthesis; chronology cross-checked against later ASI studies.",
  },
  {
    sourceCode: "SRC-ORAL-VILLAGE",
    title: "Goa Community & Village Oral Heritage Registry (Field Recording Placeholder)",
    authorOrInstitution: "Goa Heritage Community Archive",
    publicationDate: "Pending Field Documentation",
    sourceCategory: "oral_history",
    urlOrArchiveRef: "Phase 2/4 Community Oral History Protocol",
    archiveCollection: "Community Oral Heritage",
    licenseOrRights: "Community Consent Required",
    colonialContextNote: "Distinguished strictly from contemporary documentary records.",
  },
  {
    sourceCode: "SRC-INDIA-MEA-1961",
    title: "Integration of Goa, Daman and Diu — Official Statements and Documents",
    authorOrInstitution: "Ministry of External Affairs, Government of India",
    publicationDate: "1961 (records series)",
    sourceCategory: "government_documentation",
    urlOrArchiveRef: "MEA Historical Division records; National Archives of India",
    archiveCollection: "MEA Historical Division",
    licenseOrRights: "Government of India Public Record",
    colonialContextNote:
      "Official Indian account of the December 1961 action; read alongside Portuguese diplomatic and press records for the opposing contemporary record.",
  },
  {
    sourceCode: "SRC-UNSC-1961",
    title: "Security Council debates on the Portuguese territories in India (1961)",
    authorOrInstitution: "United Nations Security Council",
    publicationDate: "1961",
    sourceCategory: "primary_source",
    urlOrArchiveRef: "https://digitallibrary.un.org/",
    archiveCollection: "UN Digital Library — Security Council verbatim records",
    licenseOrRights: "Public Institutional Reference",
    colonialContextNote:
      "Cold War-era diplomatic record containing Indian, Portuguese, and third-party interventions; statements are attributed, not treated as neutral findings.",
  },
  {
    sourceCode: "SRC-PINTO-2007",
    title: "Goa: The Liberation Struggle and the Making of a Multi-Cultural Society",
    authorOrInstitution: "C. R. de Souza Pinto (ed.); historiographical essay",
    publicationDate: "Modern research synthesis",
    sourceCategory: "academic_publication",
    urlOrArchiveRef: "Cited as a secondary synthesis; verify edition and pagination before page-level citation",
    archiveCollection: "Academic literature on modern Goa",
    licenseOrRights: "Scholarly Citation",
    colonialContextNote:
      "Used here only as a contextualizing reference; precise chapter/page claims require direct verification.",
  },
];

export const RESEARCH_PILLARS = [
  {
    number: "01",
    title: "Historical Integrity",
    description:
      "Every date, attribution, and material claim is separated from conjecture. Where records end, the platform explicitly marks the gap.",
  },
  {
    number: "02",
    title: "Multiple Perspectives",
    description:
      "Competing academic interpretations, epigraphic readings, and oral traditions are presented side by side with named source attribution.",
  },
  {
    number: "03",
    title: "Transparent Evidence",
    description:
      "Seven distinct evidence categories replace opaque reliability scores—distinguishing primary archives from secondary commentary.",
  },
  {
    number: "04",
    title: "Living Heritage",
    description:
      "Beyond famous stone facades: khazan agro-ecology, village communities, vernacular homes, and pre-colonial maritime connections.",
  },
] as const;

export const BASELINE_MONUMENTS: BaselineMonument[] = [
  {
    slug: "tambdi-surla-mahadeva-temple",
    plateNumber: "PLATE I",
    name: "Tambdi Surla Mahadeva Temple",
    region: "Sanguem (Bhagwan Mahaveer Sanctuary)",
    taluka: "Sanguem",
    category: "Temple",
    eraTag: "Kadamba",
    significanceTags: ["ASI Protected"],
    periodLabel: "12th–13th Century CE (Kadamba–Yadava period)",
    architecturalStyle: "Hemadpanti / Kadamba–Yadava Basalt Masonry",
    primaryMaterials: ["Dressed basalt / chlorite-schist", "Dry-stone interlocking joinery"],
    latitude: 15.4389,
    longitude: 74.2522,
    summary:
      "Widely recognized as the oldest surviving stone temple in Goa, built in an isolated forested valley from finely carved dark basalt without mortar.",
    historicalContext:
      "Constructed in the Kadamba–Yadava architectural idiom at the foothills of the Western Ghats. Its secluded forested location is frequently cited alongside its interlocking basalt masonry when discussing why it survived intact.",
    culturalSignificance:
      "Dedicated to Shiva as Mahadeva and maintained as both an active Mahashivaratri pilgrimage focus and a centrally protected monument.",
    religiousSocialContext:
      "Shaivite worship continues during annual festivals such as Mahashivaratri, linking rural forest-edge communities around Sanguem with a surviving medieval stone shrine.",
    historicalTransformations:
      "Unlike many coastal temples rebuilt or demolished in the 16th century, Tambdi Surla preserves its primary basalt masonry fabric, with modern ASI conservation stabilizing the surrounding sanctuary clearing.",
    conservationStatus:
      "Protected Monument of National Importance under the Archaeological Survey of India (ASI).",
    knownResearchGaps:
      "No surviving foundation inscription fixes the exact regnal year or individual patron of construction.",
    verificationStatus: "verified",
    citationStatus: "Linked to ASI Goa Circle, Goa Gazetteer (1979), and Kadamba scholarship.",
    archivalVisualLabel:
      "Architectural Elevation Placeholder — Verified ASI / Archival Plate Attribution Pending",
    coordinatesLabel: "15.439° N, 74.252° E (Sanguem)",
    events: [
      {
        eraSlug: "kadamba-era",
        title: "Temple construction in Kadamba–Yadava style",
        yearLabel: "12th–13th Century CE",
        precision: "century",
        description:
          "Architectural typology and carved mouldings date the sanctuary to the 12th–13th century CE.",
      },
    ],
    architecturalElements: [
      {
        elementName: "Garbhagriha & Stepped Kadamba Shikhara",
        style: "Kadamba–Yadava",
        materials: ["Basalt / chlorite-schist"],
        structuralRole: "Sanctum & corbelled superstructure",
        description:
          "Plain exterior sanctum walls surmounted by a tiered pyramidal tower constructed using dry-stone interlocking courses.",
        annotationX: 50,
        annotationY: 32,
      },
      {
        elementName: "Pillared Sabhamandapa",
        style: "Hemadpanti",
        materials: ["Carved basalt"],
        structuralRole: "Open pillared assembly hall",
        description:
          "Features carved pillars with lotus medallions and geometric brackets framing a stone Nandi.",
        annotationX: 34,
        annotationY: 64,
      },
    ],
    claims: [
      {
        claimIdentifier: "CLM-TS-001",
        claimText:
          "Tambdi Surla Mahadeva Temple is the oldest surviving intact stone temple in Goa, built without mortar from dressed dark basalt.",
        evidenceCategory: "government_documentation",
        verificationStatus: "verified",
        epistemicNote: "Established in ASI monument protection inventory and Goa Gazetteer surveys.",
        sourceCodes: ["SRC-ASI-GOA", "SRC-GAZ-1979"],
      },
      {
        claimIdentifier: "CLM-TS-004",
        claimText:
          "Historians weigh geographic isolation deep inside Sahyadri forest against dry-stone durability when explaining why Tambdi Surla survived intact.",
        evidenceCategory: "academic_publication",
        verificationStatus: "scholarly_interpretation",
        epistemicNote:
          "No contemporary chronicle explicitly explains its survival; remains scholarly synthesis.",
        sourceCodes: ["SRC-MORAES-1931", "SRC-GAZ-1979"],
      },
    ],
    relatedMonuments: [],
  },
  {
    slug: "basilica-of-bom-jesus",
    plateNumber: "PLATE II",
    name: "Basilica of Bom Jesus",
    region: "Old Goa (Velha Goa)",
    taluka: "Tiswadi",
    category: "Church",
    eraTag: "Estado da Índia",
    significanceTags: ["UNESCO World Heritage", "ASI Protected"],
    periodLabel: "Begun 1594; Consecrated 1605",
    architecturalStyle: "Jesuit Mannerist / Indo-Portuguese Baroque",
    primaryMaterials: ["Local laterite blocks", "Carved basalt facade", "Lime plaster (interior)"],
    latitude: 15.5009,
    longitude: 73.9116,
    summary:
      "A landmark Jesuit church in the former capital of the Estado da Índia, preserving the unplastered laterite exterior revealed during mid-20th-century conservation.",
    historicalContext:
      "Constructed by the Society of Jesus between 1594 and 1605 and housing the silver-and-marble tomb ensemble of St. Francis Xavier. Part of the UNESCO World Heritage Churches and Convents of Goa ensemble.",
    culturalSignificance:
      "Exemplifies Mannerist architectural proportions executed in Goan laterite and remains an international center of religious heritage.",
    religiousSocialContext:
      "Serves as a major Catholic pilgrimage destination, particularly during decennial expositions of St. Francis Xavier, while standing at the heart of a wider multi-faith heritage landscape.",
    historicalTransformations:
      "Originally finished in protective white lime plaster like neighboring Old Goa churches; 1950s restoration stripped the exterior plaster, creating the exposed red laterite look familiar today.",
    conservationStatus:
      "UNESCO World Heritage Site (List No. 234); conserved and protected by the ASI.",
    knownResearchGaps:
      "Workshop attribution between European Jesuit designers and local Goan stone artisans across individual interior elements remains under study.",
    verificationStatus: "verified",
    citationStatus: "Linked to UNESCO List No. 234 & ASI Goa Circle.",
    archivalVisualLabel:
      "Facade & Masonry Placeholder — Historical Pre-Conservation vs. Present Plate Pending",
    coordinatesLabel: "15.501° N, 73.912° E (Old Goa)",
    events: [
      {
        eraSlug: "estado-da-india",
        title: "Foundation stone laid by the Society of Jesus",
        yearLabel: "1594 CE",
        precision: "exact",
        description: "Construction began in November 1594 in Old Goa.",
      },
      {
        eraSlug: "estado-da-india",
        title: "Consecration of the Basilica",
        yearLabel: "1605 CE",
        precision: "exact",
        description: "Consecrated in May 1605 by Archbishop Dom Aleixo de Menezes.",
      },
      {
        eraSlug: "post-1961-conservation",
        title: "UNESCO World Heritage Inscription",
        yearLabel: "1986 CE",
        precision: "exact",
        description: "Inscribed under Churches and Convents of Goa (List No. 234).",
      },
      {
        eraSlug: "post-1961-conservation",
        title: "Political context after liberation",
        yearLabel: "1961 CE",
        precision: "exact",
        description: "Portuguese administration ended during Operation Vijay; Old Goa's monumental precinct subsequently entered Indian ASI and UNESCO conservation frameworks. See the Liberation & Struggle history.",
      },
    ],
    architecturalElements: [
      {
        elementName: "Three-Storey Basalt Mannerist Facade",
        style: "Mannerist / Baroque",
        materials: ["Carved basalt"],
        structuralRole: "Main western elevation",
        description:
          "Combines Ionic, Doric, and Corinthian orders crowned with the IHS Jesuit emblem.",
        annotationX: 50,
        annotationY: 38,
      },
      {
        elementName: "Exposed Laterite Nave Walls",
        style: "Goan Laterite Masonry",
        materials: ["Quarried laterite blocks"],
        structuralRole: "Load-bearing nave enclosure",
        description:
          "Originally lime-plastered to shelter porous laterite from monsoon rain; stripped during 1950s restoration.",
        annotationX: 28,
        annotationY: 65,
      },
    ],
    claims: [
      {
        claimIdentifier: "CLM-BJ-001",
        claimText:
          "Construction of the Basilica of Bom Jesus began in 1594, was consecrated in 1605, and was inscribed by UNESCO in 1986.",
        evidenceCategory: "government_documentation",
        verificationStatus: "verified",
        epistemicNote: "Confirmed across UNESCO World Heritage dossier and ASI records.",
        sourceCodes: ["SRC-UNESCO-234", "SRC-ASI-GOA"],
      },
      {
        claimIdentifier: "CLM-OG-001",
        claimText:
          "Old Goa's monumental precinct overlays the earlier Adil Shahi port town of Ela along the Mandovi River.",
        evidenceCategory: "academic_publication",
        verificationStatus: "verified",
        epistemicNote: "Documented in socio-economic histories of Goa.",
        sourceCodes: ["SRC-DESOUZA-1979", "SRC-GAZ-1979"],
      },
    ],
    relatedMonuments: [
      {
        relatedSlug: "se-cathedral-old-goa",
        relatedName: "Sé Cathedral (Cathedral of Santa Catarina)",
        relationshipType: "UNESCO Old Goa Precinct",
        description:
          "Adjacent monumental complex within Velha Goa inscribed jointly on the UNESCO World Heritage List.",
      },
    ],
  },
  {
    slug: "fort-aguada",
    plateNumber: "PLATE III",
    name: "Fort Aguada",
    region: "Sinquerim headland",
    taluka: "Bardez",
    category: "Fort",
    eraTag: "Estado da Índia",
    significanceTags: ["ASI Protected"],
    periodLabel: "Completed 1612 CE",
    architecturalStyle: "Portuguese Coastal Bastioned Fortification",
    primaryMaterials: ["Dressed laterite masonry", "Lime mortar"],
    latitude: 15.4922,
    longitude: 73.7734,
    summary:
      "Constructed on the northern mouth of the Mandovi estuary to guard the approach to Old Goa and supply fresh spring water to ocean-going vessels.",
    historicalContext:
      "Completed in 1612 to protect the Mandovi river entrance against rival European fleets; named 'aguada' after the natural hill spring captured inside its vaulted cistern.",
    culturalSignificance:
      "Demonstrates coastal bastioned engineering fused with large-scale subterranean freshwater storage.",
    religiousSocialContext:
      "Part of the maritime infrastructure connecting Goan coastal villages, seasonal pilots, and garrisoned fortifications guarding the Mandovi bar.",
    historicalTransformations:
      "Expanded with a 19th-century lighthouse tower on the upper citadel and lower coastal ramparts that operated as a correctional prison until recent heritage repurposing.",
    conservationStatus:
      "Protected Monument under the Archaeological Survey of India (ASI); coastal weathering monitored.",
    knownResearchGaps:
      "Labor rosters of local Goan masons and quarrymen during initial 1609–1612 construction remain sparsely documented in published summaries.",
    verificationStatus: "verified",
    citationStatus: "Linked to ASI Goa Circle & Goa Gazetteer (1979).",
    archivalVisualLabel:
      "Bastion & Cistern Section Placeholder — Archival Plan Attribution Pending",
    coordinatesLabel: "15.492° N, 73.773° E (Sinquerim)",
    events: [
      {
        eraSlug: "estado-da-india",
        title: "Completion of upper citadel & cistern",
        yearLabel: "1612 CE",
        precision: "exact",
        description: "Main bastioned citadel and spring reservoir completed in 1612.",
      },
      {
        eraSlug: "post-1961-conservation",
        title: "End of Portuguese administration",
        yearLabel: "December 1961 CE",
        precision: "exact",
        description: "The Mandovi-mouth fortification passed from Portuguese control during Operation Vijay, ending 450 years of Portuguese rule in Goa. See the Liberation & Struggle history.",
      },
    ],
    architecturalElements: [
      {
        elementName: "Subterranean Vaulted Cistern",
        style: "Hydraulic Masonry",
        materials: ["Laterite", "Waterproof lime plaster"],
        structuralRole: "Freshwater supply reservoir",
        description: "Multi-chambered vaulted tank fed by a natural headland spring.",
        annotationX: 52,
        annotationY: 68,
      },
    ],
    claims: [
      {
        claimIdentifier: "CLM-FA-001",
        claimText:
          "Fort Aguada was completed in 1612 on the Sinquerim headland to defend the Mandovi estuary and supply freshwater to vessels.",
        evidenceCategory: "government_documentation",
        verificationStatus: "verified",
        epistemicNote: "Established in ASI monument protection records and Goa Gazetteer.",
        sourceCodes: ["SRC-ASI-GOA", "SRC-GAZ-1979"],
      },
    ],
    relatedMonuments: [
      {
        relatedSlug: "reis-magos-fort",
        relatedName: "Reis Magos Fort",
        relationshipType: "Estuarine Defence Pair",
        description:
          "Partner fortification inside the Mandovi narrows forming an interconnected harbour defence corridor.",
      },
    ],
  },
  {
    slug: "chandor-chandrapura-landscape",
    plateNumber: "PLATE IV",
    name: "Chandor (Chandrapura) Archaeological Landscape",
    region: "Chandor, Kushavati River basin",
    taluka: "Salcete",
    category: "Archaeological Site",
    eraTag: "Early Historic",
    significanceTags: ["ASI Protected"],
    periodLabel: "Early Historic to Kadamba Period (c. 4th–11th Century CE)",
    architecturalStyle: "Brick & Stone Temple Foundations / Riverine Urban Mound",
    primaryMaterials: ["Kiln-fired brick", "Laterite", "Carved basalt fragments"],
    latitude: 15.2614,
    longitude: 74.0412,
    summary:
      "Ancient riverine settlement linked to Chandrapura, an early political center associated with the Bhojas and early Kadambas of Goa, excavated by the ASI.",
    historicalContext:
      "Excavations across Chandor revealed multi-phase brick temple foundations, fortification walls, and sculptural remains along the Kushavati river basin.",
    culturalSignificance:
      "Anchors knowledge of pre-Portuguese urbanism and inland riverine trade prior to the later prominence of Gopakapattana and Ela.",
    religiousSocialContext:
      "Stratigraphy reflects overlapping civic and sacred spaces later overlaid by Salcete village settlements and Indo-Portuguese heritage houses.",
    historicalTransformations:
      "Shifted from a royal river port under the Bhojas and early Kadambas to an agrarian village after silting and capital relocations toward Gopakapattana.",
    conservationStatus:
      "Excavated archaeological mound protected by ASI; stratigraphic interpretation ongoing.",
    knownResearchGaps:
      "Exact internal chronology of individual subordinate brick structures beneath inhabited village plots remains unresolved.",
    verificationStatus: "scholarly_interpretation",
    citationStatus: "Linked to ASI Goa Circle & Kadamba/Gazetteer scholarship.",
    archivalVisualLabel:
      "Stratigraphic Trench Placeholder — Excavation Survey Plate Attribution Pending",
    coordinatesLabel: "15.261° N, 74.041° E (Chandor)",
    events: [
      {
        eraSlug: "bhoja-shilahara",
        title: "Early Historic & Bhoja period settlement",
        yearLabel: "c. 4th–7th Century CE",
        precision: "circa",
        description:
          "Epigraphic grants and brick structural phases indicate early urban occupation at Chandrapura.",
      },
    ],
    architecturalElements: [
      {
        elementName: "Brick Temple Plinth & Stone Threshold",
        style: "Early Historic / Kadamba",
        materials: ["Kiln-fired brick", "Basalt"],
        structuralRole: "Excavated sanctuary foundation",
        description: "Multi-phase brick walls exposed in ASI excavation trenches.",
        annotationX: 46,
        annotationY: 60,
      },
    ],
    claims: [
      {
        claimIdentifier: "GAP-CH-002",
        claimText:
          "While ASI excavations confirm multi-period occupation at Chandor, exact construction dates for several subordinate brick structures remain unresolved.",
        evidenceCategory: "archaeological_evidence",
        verificationStatus: "evidence_gap",
        epistemicNote: "Explicitly flagged as an Evidence Gap rather than interpolating dates.",
        sourceCodes: ["SRC-ASI-GOA", "SRC-MORAES-1931"],
      },
    ],
    relatedMonuments: [
      {
        relatedSlug: "usgalimal-rock-engravings",
        relatedName: "Usgalimal Rock Engravings",
        relationshipType: "Kushavati River Corridor",
        description:
          "Both sites lie along the Kushavati basin, demonstrating multi-millennial river valley occupation.",
      },
    ],
  },
  {
    slug: "safa-shahouri-masjid",
    plateNumber: "PLATE V",
    name: "Safa Shahouri Masjid",
    region: "Shahapur / Ponda",
    taluka: "Ponda",
    category: "Mosque",
    eraTag: "Adil Shahi",
    significanceTags: ["ASI Protected"],
    periodLabel: "1560 CE (Adil Shahi period)",
    architecturalStyle: "Deccan / Bijapur Adil Shahi Laterite & Masonry",
    primaryMaterials: ["Laterite stone", "Lime mortar", "Terracotta-tiled roof"],
    latitude: 15.4017,
    longitude: 74.0005,
    summary:
      "Historic 16th-century mosque built by Bijapur Sultan Ibrahim Adil Shah I in 1560 CE, paired with a stepped laterite masonry water tank.",
    historicalContext:
      "Constructed in 1560 CE while inland Ponda remained under Bijapur Adil Shahi rule; stands as Goa's most prominent surviving Adil Shahi monument.",
    culturalSignificance:
      "Illustrates Deccan architectural patronage in inland Goa and integrated tank-and-prayer-hall spatial planning.",
    religiousSocialContext:
      "Active place of Islamic worship and historic marker of Ponda's role as an inland Deccan frontier prior to the 18th-century Novas Conquistas.",
    historicalTransformations:
      "Retains its original 16th-century laterite plinth and stepped arched tank while its timber-and-tile pitched roof reflects later protective adaptation to Goa's heavy monsoon.",
    conservationStatus:
      "Protected Monument of National Importance under the Archaeological Survey of India (ASI).",
    knownResearchGaps:
      "Original layout of adjoining gardens and subsidiary pavilions mentioned in regional traditions requires subsurface verification.",
    verificationStatus: "verified",
    citationStatus: "Linked to ASI Goa Circle & Goa Gazetteer (1979).",
    archivalVisualLabel:
      "Tank & Prayer Hall Placeholder — Archival Survey Attribution Pending",
    coordinatesLabel: "15.402° N, 74.001° E (Ponda)",
    events: [
      {
        eraSlug: "deccan-transitions",
        title: "Construction under Ibrahim Adil Shah I",
        yearLabel: "1560 CE",
        precision: "exact",
        description: "Built in 1560 CE alongside the stepped rectangular water tank.",
      },
    ],
    architecturalElements: [
      {
        elementName: "Pointed-Arch Prayer Hall & Stepped Tank",
        style: "Bijapur Adil Shahi",
        materials: ["Laterite", "Lime plaster"],
        structuralRole: "Prayer chamber & ablution tank",
        description:
          "Elevated plinth chamber overlooking a rectangular laterite tank lined with arched niches.",
        annotationX: 50,
        annotationY: 54,
      },
    ],
    claims: [
      {
        claimIdentifier: "CLM-SM-001",
        claimText:
          "Safa Shahouri Masjid in Ponda was built in 1560 CE by Ibrahim Adil Shah I of Bijapur and is protected by the ASI.",
        evidenceCategory: "government_documentation",
        verificationStatus: "verified",
        epistemicNote: "Confirmed by ASI monument registry and Goa Gazetteer.",
        sourceCodes: ["SRC-ASI-GOA", "SRC-GAZ-1979"],
      },
    ],
    relatedMonuments: [],
  },
  {
    slug: "usgalimal-rock-engravings",
    plateNumber: "PLATE VI",
    name: "Usgalimal Rock Engravings",
    region: "Kushavati River bank, Usgalimal",
    taluka: "Sanguem",
    category: "Archaeological Site",
    eraTag: "Prehistoric",
    significanceTags: ["State Protected"],
    periodLabel: "Prehistoric (Chronology debated)",
    architecturalStyle: "Open-Air Lateritic Petroglyphs",
    primaryMaterials: ["Exposed natural laterite plateau shelf"],
    latitude: 15.1745,
    longitude: 74.1292,
    summary:
      "Over one hundred prehistoric engravings incised into a flat laterite river shelf along the Kushavati, depicting bovids, human figures, and a labyrinth motif.",
    historicalContext:
      "Documented in the early 1990s after monsoon silt cleared from the laterite bed; protected by the Goa Directorate of Archives and Archaeology.",
    culturalSignificance:
      "Provides rare visual evidence of prehistoric ritual and ecological engagement in Goa's inland river valleys.",
    religiousSocialContext:
      "Locally revered in surrounding villages as 'Goravancho Pal' or ancestral cattle-grazing stones, illustrating continuity between prehistoric landscapes and folk memory.",
    historicalTransformations:
      "Alternately buried by protective riverine silt and exposed seasonally until state heritage conservation cleared and fenced the laterite shelf.",
    conservationStatus:
      "Protected State Archaeological Site; seasonal monsoon submergence poses ongoing weathering challenges.",
    knownResearchGaps:
      "Direct radiometric dating of exposed open-air laterite incisions is not feasible; chronological span rests on stylistic comparison.",
    verificationStatus: "scholarly_interpretation",
    citationStatus: "Linked to Goa State Archaeology Registry; direct dating remains open.",
    archivalVisualLabel:
      "Petroglyph Survey Placeholder — Measured Rubbing & Archival Plate Pending",
    coordinatesLabel: "15.175° N, 74.129° E (Usgalimal)",
    events: [
      {
        eraSlug: "prehistoric-rock-art",
        title: "Creation of Kushavati petroglyph panels",
        yearLabel: "Prehistoric (exact millennia debated)",
        precision: "disputed",
        description: "Stylistic comparisons suggest Mesolithic-to-Iron Age horizons.",
      },
    ],
    architecturalElements: [
      {
        elementName: "Labyrinth & Bovid Petroglyph Panel",
        style: "Prehistoric Rock Art",
        materials: ["Natural laterite shelf"],
        structuralRole: "Incised visual surface",
        description:
          "Shallow pecked grooves depicting humped cattle, deer, and a seven-circuit labyrinth.",
        annotationX: 54,
        annotationY: 58,
      },
    ],
    claims: [
      {
        claimIdentifier: "CLM-UG-001",
        claimText:
          "Usgalimal's lateritic engravings are recognized as prehistoric rock art protected by Goa State Archaeology, though absolute dates remain stylistically inferred.",
        evidenceCategory: "archaeological_evidence",
        verificationStatus: "scholarly_interpretation",
        epistemicNote: "Acknowledges chronological uncertainty transparently.",
        sourceCodes: ["SRC-GOA-ARCH"],
      },
    ],
    relatedMonuments: [
      {
        relatedSlug: "chandor-chandrapura-landscape",
        relatedName: "Chandor (Chandrapura) Archaeological Landscape",
        relationshipType: "Kushavati River Corridor",
        description: "Upstream-downstream river valley connection within the Kushavati basin.",
      },
    ],
  },
  {
    slug: "reis-magos-fort",
    plateNumber: "PLATE VII",
    name: "Reis Magos Fort",
    region: "Verem, Mandovi north bank",
    taluka: "Bardez",
    category: "Fort",
    eraTag: "Estado da Índia",
    significanceTags: ["State Protected"],
    periodLabel: "Constructed 1551 CE (expanded 1707)",
    architecturalStyle: "Portuguese Estuarine Bastion & Terraced Ramparts",
    primaryMaterials: ["Laterite masonry", "Lime plaster"],
    latitude: 15.4981,
    longitude: 73.8091,
    summary:
      "Compact headland fortification built in 1551 overlooking the narrowest crossing of the Mandovi opposite Panaji, paired with the church below its ramparts.",
    historicalContext:
      "Erected during the viceroyalty of Dom Afonso de Noronha to command the Bardez riverfront, later serving as transit residence, military post, and prison before restoration.",
    culturalSignificance:
      "Illustrates adaptive reuse from 16th-century coastal defense to restored cultural heritage space.",
    religiousSocialContext:
      "Paired directly with the Church of Reis Magos at its base, uniting Franciscan parish life and military riverfront surveillance.",
    historicalTransformations:
      "Refortified in 1707, later converted into a prison until 1993, and extensively restored into a public museum and cultural center in the 2000s.",
    conservationStatus:
      "Protected State Monument restored jointly by the Government of Goa and conservation trusts.",
    knownResearchGaps:
      "Subsurface traces of pre-1551 Adil Shahi outpost structures referenced in historical summaries remain largely unexcavated.",
    verificationStatus: "verified",
    citationStatus: "Linked to Goa State Archaeology Registry & Goa Gazetteer.",
    archivalVisualLabel:
      "Estuarine Rampart Placeholder — Archival Elevation Attribution Pending",
    coordinatesLabel: "15.498° N, 73.809° E (Verem)",
    events: [
      {
        eraSlug: "estado-da-india",
        title: "Fortification erected on Verem headland",
        yearLabel: "1551 CE",
        precision: "exact",
        description: "Built in 1551 CE to guard the Mandovi river approach.",
      },
      {
        eraSlug: "post-1961-conservation",
        title: "End of Portuguese administration",
        yearLabel: "December 1961 CE",
        precision: "exact",
        description: "The Verem-headland fortification passed from Portuguese control during Operation Vijay. See the Liberation & Struggle history.",
      },
    ],
    architecturalElements: [
      {
        elementName: "Terraced Laterite Turrets & Machicolations",
        style: "16th-century Portuguese Military",
        materials: ["Dressed laterite"],
        structuralRole: "Estuarine gun battery",
        description: "Sloping curtain walls adapted to steep headland contours.",
        annotationX: 38,
        annotationY: 58,
      },
    ],
    claims: [
      {
        claimIdentifier: "CLM-RM-001",
        claimText:
          "Reis Magos Fort was erected in 1551 CE on the Verem headland controlling the Mandovi river mouth and is a State Protected Monument.",
        evidenceCategory: "government_documentation",
        verificationStatus: "verified",
        epistemicNote: "Supported by Goa State Archaeology records and Gazetteer.",
        sourceCodes: ["SRC-GOA-ARCH", "SRC-GAZ-1979"],
      },
    ],
    relatedMonuments: [
      {
        relatedSlug: "fort-aguada",
        relatedName: "Fort Aguada",
        relationshipType: "Estuarine Defence Pair",
        description: "Paired with Fort Aguada downstream to command the Mandovi approaches.",
      },
    ],
  },
  {
    slug: "se-cathedral-old-goa",
    plateNumber: "PLATE VIII",
    name: "Sé Cathedral (Cathedral of Santa Catarina)",
    region: "Old Goa (Velha Goa)",
    taluka: "Tiswadi",
    category: "Church",
    eraTag: "Estado da Índia",
    significanceTags: ["UNESCO World Heritage", "ASI Protected"],
    periodLabel: "Begun 1562; Consecrated 1640",
    architecturalStyle: "Portuguese–Tuscan Exterior / Corinthian Interior",
    primaryMaterials: ["Laterite masonry", "Lime plaster", "Granite/basalt detailing"],
    latitude: 15.5037,
    longitude: 73.9122,
    summary:
      "Seat of the Archdiocese of Goa and one of the largest ecclesiastical buildings in Asia, constructed over nearly eight decades from 1562 to 1640.",
    historicalContext:
      "Commissioned to commemorate the 1510 capture of Goa on St. Catherine's feast day; its northern bell tower collapsed in 1776, leaving today's asymmetrical profile.",
    culturalSignificance:
      "Reflects the monumental urban scale of 16th–17th century Old Goa prior to its demographic shift toward Panaji.",
    religiousSocialContext:
      "Remains the metropolitan cathedral seat of the Archdiocese of Goa and Daman, anchoring major liturgical ceremonies in Old Goa.",
    historicalTransformations:
      "Built across 78 years; lost its northern tower to structural collapse in 1776 while retaining its southern tower housing the famous 'Golden Bell'.",
    conservationStatus:
      "UNESCO World Heritage Site (List No. 234); conserved and protected by the ASI.",
    knownResearchGaps:
      "Local Goan guild and artisan labor records behind the decades-long masonry phases remain dispersed across archives.",
    verificationStatus: "verified",
    citationStatus: "Linked to UNESCO List No. 234 & ASI Goa Circle.",
    archivalVisualLabel:
      "Single-Tower Elevation Placeholder — Archival Plate Attribution Pending",
    coordinatesLabel: "15.504° N, 73.912° E (Old Goa)",
    events: [
      {
        eraSlug: "estado-da-india",
        title: "Construction begun under royal patronage",
        yearLabel: "1562 CE",
        precision: "exact",
        description: "Initial foundations laid in 1562 CE.",
      },
      {
        eraSlug: "estado-da-india",
        title: "Consecration of Sé Cathedral",
        yearLabel: "1640 CE",
        precision: "exact",
        description: "Main structure consecrated in 1640 CE.",
      },
    ],
    architecturalElements: [
      {
        elementName: "Surviving Southern Bell Tower (Golden Bell)",
        style: "Tuscan Masonry",
        materials: ["Plastered laterite"],
        structuralRole: "Campanile",
        description: "Remaining southern tower after the northern tower collapsed in 1776.",
        annotationX: 66,
        annotationY: 42,
      },
    ],
    claims: [
      {
        claimIdentifier: "CLM-SC-001",
        claimText:
          "Sé Cathedral in Old Goa was begun in 1562, consecrated in 1640, and lost its northern tower in 1776.",
        evidenceCategory: "government_documentation",
        verificationStatus: "verified",
        epistemicNote: "Confirmed in UNESCO World Heritage and ASI records.",
        sourceCodes: ["SRC-UNESCO-234", "SRC-ASI-GOA"],
      },
    ],
    relatedMonuments: [
      {
        relatedSlug: "basilica-of-bom-jesus",
        relatedName: "Basilica of Bom Jesus",
        relationshipType: "UNESCO Old Goa Precinct",
        description: "Adjacent monument across the Old Goa central precinct.",
      },
    ],
  },
];

export const ARCHITECTURAL_TYPOLOGY_STUDIES: ArchitecturalTypologyStudy[] = [
  {
    id: "kadamba-basalt",
    plate: "STUDY A • STONE MASONRY",
    variant: "temple",
    title: "Kadamba–Yadava Dry-Stone Basalt Temple",
    eraSummary: "12th–13th Century CE • Tambdi Surla Typology",
    materialsSummary: "Chlorite-schist / Basalt, dry-stone interlocking joinery",
    overview:
      "Built without lime mortar by dressing interlocking basalt blocks, balancing heavy monsoon runoff with stepped pyramidal corbelling and an open pillared mandapa.",
    elements: [
      {
        elementName: "Stepped Kadamba Shikhara",
        style: "Kadamba–Yadava",
        materials: ["Dressed basalt"],
        structuralRole: "Tiered pyramidal tower over sanctum",
        description:
          "Horizontal receding stone courses shed heavy Western Ghats monsoon rain while distributing roof weight directly onto thick sanctum walls.",
        annotationX: 50,
        annotationY: 28,
      },
      {
        elementName: "Garbhagriha Sanctum Core",
        style: "Hemadpanti",
        materials: ["Mortarless basalt blocks"],
        structuralRole: "Load-bearing inner shrine",
        description:
          "Plain exterior wall faces contrast with carved lintels inside, minimizing water traps on the stone skin.",
        annotationX: 50,
        annotationY: 58,
      },
      {
        elementName: "Pillared Sabhamandapa",
        style: "Kadamba–Yadava",
        materials: ["Lathe-turned & carved basalt"],
        structuralRole: "Open assembly hall",
        description:
          "Cross-ventilated pillared porch with lotus medallions and stepped plinth seating (kakshasana).",
        annotationX: 30,
        annotationY: 66,
      },
    ],
  },
  {
    id: "laterite-ecclesiastical",
    plate: "STUDY B • LATERITE & LIME",
    variant: "basilica",
    title: "Indo-Portuguese Ecclesiastical Vaults & Facades",
    eraSummary: "16th–17th Century CE • Old Goa Ensemble",
    materialsSummary: "Quarried laterite blocks, shell-lime plaster, carved basalt portals",
    overview:
      "Paired imported Mannerist facade geometry with local iron-rich laterite blocks that harden on air exposure and rely on breathable lime plaster for monsoon protection.",
    elements: [
      {
        elementName: "Classical Order Facade Screen",
        style: "Mannerist / Baroque",
        materials: ["Carved basalt"],
        structuralRole: "Ceremonial western elevation",
        description:
          "Three-tier superposition of Doric, Ionic, and Corinthian pilasters framing circular oculi and Jesuit/royal emblems.",
        annotationX: 50,
        annotationY: 36,
      },
      {
        elementName: "Buttressed Laterite Nave",
        style: "Goan Laterite Masonry",
        materials: ["Laterite blocks", "Shell-lime mortar"],
        structuralRole: "Thick thermal & vault-bearing walls",
        description:
          "Deep masonry walls absorb lateral thrust from barrel or coffered vaults while keeping interior temperatures cool.",
        annotationX: 25,
        annotationY: 62,
      },
      {
        elementName: "Arcaded Portal Bays",
        style: "Portuguese Renaissance",
        materials: ["Basalt & lime stucco"],
        structuralRole: "Processional entry thresholds",
        description:
          "Tripartite arched bays connecting exterior churchyard squares to high-volume timber/stone naves.",
        annotationX: 72,
        annotationY: 70,
      },
    ],
  },
  {
    id: "coastal-bastion",
    plate: "STUDY C • COASTAL DEFENCE",
    variant: "fort",
    title: "Estuarine Bastioned Fortifications",
    eraSummary: "16th–17th Century CE • Aguada & Reis Magos",
    materialsSummary: "Dressed laterite scarp walls, hydraulic lime cisterns",
    overview:
      "Adapted Renaissance trace italienne angled bastions to steep lateritic headlands guarding the Mandovi bar while harvesting hillside springs.",
    elements: [
      {
        elementName: "Angled Laterite Bastion & Watchtower",
        style: "Trace Italienne",
        materials: ["Dressed laterite masonry"],
        structuralRole: "Deflecting artillery & estuarine sightlines",
        description:
          "Sloping battered walls resist cannon impact and eliminate blind spots along river approaches.",
        annotationX: 35,
        annotationY: 56,
      },
      {
        elementName: "Subterranean Vaulted Water Cistern",
        style: "Hydraulic Engineering",
        materials: ["Laterite", "Waterproof lime plaster"],
        structuralRole: "Freshwater supply for fleets",
        description:
          "Multi-chambered arched reservoir capturing natural spring seepage beneath the upper courtyard.",
        annotationX: 54,
        annotationY: 72,
      },
      {
        elementName: "Estuarine Sea Gate & Lighthouse",
        style: "Colonial Maritime",
        materials: ["Laterite & lime render"],
        structuralRole: "Harbour signalling & resupply",
        description:
          "Positioned along the headland crest to guide vessels over the shifting Mandovi sandbar.",
        annotationX: 50,
        annotationY: 28,
      },
    ],
  },
  {
    id: "vernacular-house",
    plate: "STUDY D • VERNACULAR DOMESTIC",
    variant: "house",
    title: "Vernacular & Indo-Portuguese Goan House",
    eraSummary: "18th–20th Century CE • Chandor, Loutolim & Fontainhas",
    materialsSummary: "Laterite walls, countrywood trusses, Mangalore tiles, karepan shell panes",
    overview:
      "Climatically tuned Goan residences uniting shaded social porches, translucent oyster-shell windows, steep monsoon roofs, and private interior courtyards.",
    elements: [
      {
        elementName: "Steep Pitched Mangalore-Tiled Roof",
        style: "Vernacular Monsoon Roof",
        materials: ["Countrywood rafters", "Terracotta tiles"],
        structuralRole: "Rapid rainwater shedding & overhang shade",
        description:
          "Deep overhanging eaves shield lime-plastered laterite walls from driving southwest monsoon rains.",
        annotationX: 50,
        annotationY: 28,
      },
      {
        elementName: "Karepan (Oyster-Shell) Windows",
        style: "Indo-Portuguese Craft",
        materials: ["Placuna placenta nacre shells", "Timber lattice"],
        structuralRole: "Diffused glare-free daylighting",
        description:
          "Thin polished windowpane oysters filter intense tropical sunlight into cool interior rooms while admitting monsoon breeze.",
        annotationX: 32,
        annotationY: 54,
      },
      {
        elementName: "Balcão (Front Verandah Porch)",
        style: "Goan Social Threshold",
        materials: ["Masonry bench", "Turned timber/masonry pillars"],
        structuralRole: "Semi-public neighborhood interface",
        description:
          "Built-in masonry seating flanking the entrance steps where households greet passersby without breaching private inner halls.",
        annotationX: 70,
        annotationY: 66,
      },
      {
        elementName: "Rajangan (Interior Courtyard)",
        style: "Traditional Konkan Plan",
        materials: ["Laterite plinth", "Open-to-sky drainage"],
        structuralRole: "Passive stack ventilation & domestic hub",
        description:
          "Draws warm air upward through central rooms while hosting family rituals and monsoon drying spaces.",
        annotationX: 50,
        annotationY: 74,
      },
    ],
  },
];

export const HISTORICAL_ERAS: HistoricalEra[] = [
  {
    slug: "prehistoric-rock-art",
    span: "Prehistoric — c. 1st Millennium BCE",
    title: "Lateritic Plateaus & Kushavati Petroglyphs",
    summary:
      "Open-air rock engravings along the Kushavati River (such as Usgalimal) and megalithic traces demonstrate human settlement and ritual landscape engagement long before coastal urban capitals.",
    evidenceNote:
      "Archaeological survey evidence; absolute dating remains bounded by stylistic and stratigraphic methods.",
    status: "scholarly_interpretation",
  },
  {
    slug: "bhoja-shilahara",
    span: "c. 4th – 10th Century CE",
    title: "Early Historic Polities: Bhojas, Mauryas of Konkan & Shilaharas",
    summary:
      "Copper-plate grants and riverine settlements around Chandrapura (Chandor) and Gopakapattana indicate early agrarian state formation and Indian Ocean trade links.",
    evidenceNote: "Epigraphic copper-plate inscriptions & ASI trench excavations.",
    status: "verified",
  },
  {
    slug: "kadamba-era",
    span: "c. 10th – early 14th Century CE",
    title: "The Kadambas of Goa",
    summary:
      "Centered initially at Chandrapura and later Gopakapattana (Goa Velha), the Kadambas fostered maritime trade, temple patronage, and distinctive stone architecture.",
    evidenceNote: "Verified through royal inscriptions, numismatics, and surviving temple architecture.",
    status: "verified",
  },
  {
    slug: "deccan-transitions",
    span: "14th – early 16th Century CE",
    title: "Bahmani, Vijayanagara & Adil Shahi Rule",
    summary:
      "Goa became a contested strategic port between Deccan sultanates and the Vijayanagara Empire, shifting the commercial center toward Ela (Old Goa) on the Mandovi.",
    evidenceNote:
      "Chronicles, Persian/Deccan records, and surviving structural traces (e.g., Safa Shahouri Masjid).",
    status: "verified",
  },
  {
    slug: "estado-da-india",
    span: "1510 – 1961 CE",
    title: "Portuguese Estado da Índia & Local Transformations",
    summary:
      "Following the 1510 conquest of Tiswadi and mid-16th-century expansion into Bardez and Salcete, monumental church-convent complexes, coastal forts, and syncretic domestic architecture reshaped Goa's built environment alongside enduring village institutions (gaunkari/comunidade).",
    evidenceNote:
      "Extensive colonial administrative archives require critical reading alongside local Konkani/Marathi and oral histories.",
    status: "verified",
  },
  {
    slug: "post-1961-conservation",
    span: "1961 – Present",
    title: "Liberation, Heritage Law & Living Communities",
    summary:
      "Post-1961 conservation placed key monuments under ASI and state archaeology protection, culminating in the 1986 UNESCO listing of Old Goa while community-led preservation debates intensify around heritage homes and khazan lands. The political transition itself—from the 1946–1961 liberation struggle through Operation Vijay, treaty recognition, the Opinion Poll, and statehood—is treated in the atlas's dedicated Liberation & Struggle history.",
    evidenceNote: "Government conservation records, UNESCO dossiers, and contemporary urban research.",
    status: "verified",
  },
];

export const PERSPECTIVE_PREVIEW_ITEMS: PerspectiveTabItem[] = [
  {
    id: "established",
    label: "Established Evidence",
    eyebrow: "CLAIM SAMPLE • CLM-OG-001",
    claimIdentifier: "CLM-OG-001",
    status: "verified",
    headline: "Old Goa's monumental core sits atop an earlier Adil Shahi port city",
    body: "Before 1510, Ela served as a thriving Bijapur Adil Shahi port along the Mandovi River. Historical accounts and structural records document how Portuguese civic and ecclesiastical precincts reused strategic riverfront plots, roadways, and building stone from earlier structures.",
    evidenceNote:
      "Linked to Teotónio R. de Souza (1979) and Goa Gazetteer (1979) in the Phase 2 source registry.",
  },
  {
    id: "interpretations",
    label: "Competing Interpretations",
    eyebrow: "CLAIM SAMPLE • CLM-TS-004",
    claimIdentifier: "CLM-TS-004",
    status: "scholarly_interpretation",
    headline: "Why Tambdi Surla survived intact when coastal temples fell",
    body: "Historians generally note two complementary explanations: first, its secluded location deep within dense Western Ghats forest beyond immediate coastal campaigns; second, the structural durability of dry-stone basalt joinery against monsoon vegetation. Researchers weigh geographic isolation vs. political peripheral status differently.",
    evidenceNote:
      "Attributable scholarly interpretations rather than a single direct contemporary chronicle explaining its preservation.",
  },
  {
    id: "gaps",
    label: "What We Still Don't Know",
    eyebrow: "KNOWLEDGE GAP • GAP-CH-002",
    claimIdentifier: "GAP-CH-002",
    status: "evidence_gap",
    headline: "Exact internal chronology of early Chandrapura's brick phases",
    body: "While excavations at Chandor confirm multi-period occupation spanning Early Historic and Kadamba layers, limited undisturbed stratigraphy across the broader inhabited village leaves exact construction dates for several subordinate structures unresolved.",
    evidenceNote:
      "Explicitly flagged as an Evidence Gap rather than interpolating missing dates.",
  },
];

export const UNKNOWN_GOA_THEMES: UnknownGoaTheme[] = [
  {
    slug: "khazan-agro-ecology",
    eyebrow: "HYDROLOGICAL HERITAGE",
    title: "Khazan Lands & Bund Engineering",
    regionFocus: "Tiswadi, Salcete & Bardez Estuaries",
    summary:
      "Centuries-old tidal estuarine embankments (bunds), sluice gates (manos), and saline-tolerant rice fields engineered cooperatively through village gaunkari (comunidade) systems.",
    whyItMatters:
      "Demonstrates that Goa's oldest monumental infrastructure is ecological and collective—not only carved stone.",
    status: "verified",
  },
  {
    slug: "vernacular-houses",
    eyebrow: "DOMESTIC ARCHITECTURE",
    title: "Indo-Portuguese & Vernacular Goan Houses",
    regionFocus: "Chandor, Loutolim, Fontainhas & Assagao",
    summary:
      "Balcões, oyster-shell window panes (karepan), steep Mangalore-tiled roofs, and central rajangan courtyards blending climatic adaptation with cross-cultural craft.",
    whyItMatters:
      "Reveals how Goan artisans adapted global trade materials to heavy monsoons and joint-family social spaces.",
    status: "verified",
  },
  {
    slug: "sacred-groves-devrai",
    eyebrow: "INTANGIBLE & ECOLOGICAL HERITAGE",
    title: "Devrais (Sacred Groves) & Village Shrines",
    regionFocus: "Sattari, Canacona & Sanguem Hinterlands",
    summary:
      "Community-protected forest patches anchored by local folk deities (rakhandar, betall), preserving biodiversity alongside non-textual oral traditions.",
    whyItMatters:
      "Preserves pre-temple landscape memory that rarely appears in colonial or royal stone inscriptions.",
    status: "oral_tradition",
  },
  {
    slug: "maritime-trade-networks",
    eyebrow: "INDIAN OCEAN CONNECTIONS",
    title: "Gopakapattana & Overland Ghat Passes",
    regionFocus: "Goa Velha & Western Ghats Corridors",
    summary:
      "Long before European arrival, Goan ports linked Arabian Sea horse and spice networks with Deccan plateau kingdoms via fortified Ghat trade routes.",
    whyItMatters:
      "Reframes Goa from an isolated enclave into a millennia-old crossroads of maritime and overland exchange.",
    status: "scholarly_interpretation",
  },
];

export const EVIDENCE_CATEGORIES: EvidenceCategoryDef[] = [
  {
    id: "primary_source",
    label: "Primary Sources",
    description:
      "Contemporary inscriptions, copper-plate grants, letters, travelogues, municipal decrees, and architectural plans created during the period under study.",
    cautionNote:
      "Colonial-era administrative chronicles are never treated as neutral; institutional perspective and date are always surfaced.",
  },
  {
    id: "archaeological_evidence",
    label: "Archaeological Evidence",
    description:
      "Stratigraphic excavation findings, architectural foundations, ceramics, numismatics, and rock-art surveys.",
    cautionNote:
      "Material stratigraphy is distinguished from later interpretive narratives placed onto the artifacts.",
  },
  {
    id: "academic_publication",
    label: "Academic Publications",
    description:
      "Peer-reviewed monographs, journal articles, epigraphic studies, and doctoral theses by historians and architectural scholars.",
    cautionNote:
      "Citations include author, year, and page references where verified; competing scholarly schools are cross-linked.",
  },
  {
    id: "government_documentation",
    label: "Government Documentation",
    description:
      "Archaeological Survey of India (ASI) protection notifications, State Directorate of Archives & Archaeology records, and UNESCO nomination dossiers.",
    cautionNote:
      "Used primarily for legal conservation status, physical inventories, and preservation timelines.",
  },
  {
    id: "museum_institutional",
    label: "Museum & Institutional Records",
    description:
      "Catalogued object descriptions, conservation reports, and archival photographs held by museums and heritage trusts.",
    cautionNote:
      "Displayed with collection identifiers, capture era, and explicit copyright/licensing status.",
  },
  {
    id: "oral_history",
    label: "Oral Histories",
    description:
      "Recorded village traditions, comunidade memories, artisan knowledge, and community narratives passed across generations.",
    cautionNote:
      "Honored as vital cultural evidence while clearly labeled distinct from dated documentary proof.",
  },
  {
    id: "secondary_source",
    label: "Secondary Sources",
    description:
      "Synthesized historical surveys, architectural guides, and curated encyclopedic entries grounded in primary scholarship.",
    cautionNote:
      "Never used alone to substantiate contested claims when primary or archaeological records exist.",
  },
];

export const SAMPLE_ASSISTANT_QUESTIONS = [
  "Why was Fort Aguada built around a freshwater spring rather than only as a coastal battery?",
  "What architectural and masonry differences distinguish Tambdi Surla from laterite churches in Old Goa?",
  "What do historians and archaeologists still not know about ancient Chandrapura (Chandor)?",
  "How do colonial chronicles and local oral traditions differ in describing 16th-century village transformations?",
] as const;

export const CURATED_CLAIMS: FullClaimRecord[] = [
  {
    claimIdentifier: "CLM-TS-001",
    monumentSlug: "tambdi-surla-mahadeva-temple",
    claimText:
      "Tambdi Surla Mahadeva Temple is the oldest surviving intact stone temple in Goa, constructed without mortar from dressed dark basalt.",
    evidenceCategory: "government_documentation",
    verificationStatus: "verified",
    epistemicNote: "Established in ASI monument protection inventory and Goa Gazetteer surveys.",
    lastReviewedDate: "2026-12-08",
    sourceLinks: [
      { sourceCode: "SRC-ASI-GOA", relation: "supports", pageReference: null },
      { sourceCode: "SRC-GAZ-1979", relation: "supports", pageReference: null },
    ],
  },
  {
    claimIdentifier: "CLM-TS-004",
    monumentSlug: "tambdi-surla-mahadeva-temple",
    claimText:
      "Historians weigh geographic isolation deep inside forested Sahyadri foothills against dry-stone durability when explaining why Tambdi Surla survived intact.",
    evidenceCategory: "academic_publication",
    verificationStatus: "scholarly_interpretation",
    epistemicNote:
      "No contemporary chronicle explicitly accounts for its survival; remains scholarly synthesis.",
    lastReviewedDate: "2026-12-08",
    sourceLinks: [
      { sourceCode: "SRC-MORAES-1931", relation: "contextualizes", pageReference: null },
      { sourceCode: "SRC-GAZ-1979", relation: "contextualizes", pageReference: null },
    ],
  },
  {
    claimIdentifier: "CLM-TS-005",
    monumentSlug: "tambdi-surla-mahadeva-temple",
    claimText:
      "Local village traditions in the Sanguem foothills integrate Mahadeva worship at Tambdi Surla with annual Mahashivaratri gatherings across rural communities.",
    evidenceCategory: "oral_history",
    verificationStatus: "oral_tradition",
    epistemicNote:
      "Distinguished as living oral/devotional heritage rather than dated epigraphic proof of original patronage.",
    lastReviewedDate: "2026-12-08",
    sourceLinks: [{ sourceCode: "SRC-ORAL-VILLAGE", relation: "supports", pageReference: null }],
  },
  {
    claimIdentifier: "GAP-TS-006",
    monumentSlug: "tambdi-surla-mahadeva-temple",
    claimText:
      "No surviving royal foundation inscription has been discovered at Tambdi Surla to name its exact individual patron or regnal year.",
    evidenceCategory: "archaeological_evidence",
    verificationStatus: "evidence_gap",
    epistemicNote:
      "Dating relies strictly on architectural typology rather than an in-situ foundation record.",
    lastReviewedDate: "2026-12-08",
    sourceLinks: [
      { sourceCode: "SRC-GAZ-1979", relation: "contextualizes", pageReference: null },
      { sourceCode: "SRC-MORAES-1931", relation: "contextualizes", pageReference: null },
    ],
  },
  {
    claimIdentifier: "CLM-BJ-001",
    monumentSlug: "basilica-of-bom-jesus",
    claimText:
      "Construction of the Basilica of Bom Jesus began in 1594, was consecrated in 1605, and was inscribed by UNESCO in 1986.",
    evidenceCategory: "government_documentation",
    verificationStatus: "verified",
    epistemicNote: "Confirmed across UNESCO World Heritage dossier and ASI records.",
    lastReviewedDate: "2026-12-08",
    sourceLinks: [
      { sourceCode: "SRC-UNESCO-234", relation: "supports", pageReference: null },
      { sourceCode: "SRC-ASI-GOA", relation: "supports", pageReference: null },
    ],
  },
  {
    claimIdentifier: "CLM-OG-001",
    monumentSlug: "basilica-of-bom-jesus",
    claimText:
      "Old Goa's monumental Portuguese precinct sits atop the earlier Adil Shahi port town of Ela along the Mandovi River.",
    evidenceCategory: "academic_publication",
    verificationStatus: "verified",
    epistemicNote: "Documented in socio-economic and urban histories of Goa.",
    lastReviewedDate: "2026-12-08",
    sourceLinks: [
      { sourceCode: "SRC-DESOUZA-1979", relation: "supports", pageReference: null },
      { sourceCode: "SRC-GAZ-1979", relation: "supports", pageReference: null },
    ],
  },
  {
    claimIdentifier: "CLM-OG-002",
    monumentSlug: "basilica-of-bom-jesus",
    claimText:
      "Mid-20th-century conservation decisions removed the exterior lime plaster on the Basilica of Bom Jesus, altering its historical whitewashed appearance into today's exposed laterite aesthetic.",
    evidenceCategory: "government_documentation",
    verificationStatus: "verified",
    epistemicNote: "Documented in ASI conservation records and architectural history surveys.",
    lastReviewedDate: "2026-12-08",
    sourceLinks: [
      { sourceCode: "SRC-ASI-GOA", relation: "supports", pageReference: null },
      { sourceCode: "SRC-UNESCO-234", relation: "contextualizes", pageReference: null },
    ],
  },
  {
    claimIdentifier: "GAP-OG-003",
    monumentSlug: "basilica-of-bom-jesus",
    claimText:
      "Subsurface civic stratigraphy of the pre-1510 Adil Shahi port settlement beneath Old Goa's monumental core remains only partially mapped archaeologically.",
    evidenceCategory: "archaeological_evidence",
    verificationStatus: "evidence_gap",
    epistemicNote:
      "Explicitly marked as an archaeological gap where colonial urban redevelopment overlaid earlier plots.",
    lastReviewedDate: "2026-12-08",
    sourceLinks: [
      { sourceCode: "SRC-DESOUZA-1979", relation: "contextualizes", pageReference: null },
      { sourceCode: "SRC-ASI-GOA", relation: "contextualizes", pageReference: null },
    ],
  },
  {
    claimIdentifier: "CLM-FA-001",
    monumentSlug: "fort-aguada",
    claimText:
      "Fort Aguada was completed in 1612 on the Sinquerim headland to defend the Mandovi estuary and supply freshwater to vessels.",
    evidenceCategory: "government_documentation",
    verificationStatus: "verified",
    epistemicNote: "Established in ASI monument protection records and Goa Gazetteer.",
    lastReviewedDate: "2026-12-08",
    sourceLinks: [
      { sourceCode: "SRC-ASI-GOA", relation: "supports", pageReference: null },
      { sourceCode: "SRC-GAZ-1979", relation: "supports", pageReference: null },
    ],
  },
  {
    claimIdentifier: "CLM-CH-001",
    monumentSlug: "chandor-chandrapura-landscape",
    claimText:
      "Excavations at Chandor uncovered brick temple foundations, stone architectural fragments, and fortification traces identifying it with historic Chandrapura.",
    evidenceCategory: "archaeological_evidence",
    verificationStatus: "verified",
    epistemicNote: "Confirmed across 20th-century and ASI excavation campaigns.",
    lastReviewedDate: "2026-12-08",
    sourceLinks: [
      { sourceCode: "SRC-ASI-GOA", relation: "supports", pageReference: null },
      { sourceCode: "SRC-MORAES-1931", relation: "supports", pageReference: null },
    ],
  },
  {
    claimIdentifier: "GAP-CH-002",
    monumentSlug: "chandor-chandrapura-landscape",
    claimText:
      "While ASI excavations confirm multi-period occupation at Chandor, exact construction dates for several subordinate brick structures remain unresolved.",
    evidenceCategory: "archaeological_evidence",
    verificationStatus: "evidence_gap",
    epistemicNote: "Explicitly flagged as an Evidence Gap rather than interpolating dates.",
    lastReviewedDate: "2026-12-08",
    sourceLinks: [
      { sourceCode: "SRC-ASI-GOA", relation: "contextualizes", pageReference: null },
      { sourceCode: "SRC-MORAES-1931", relation: "contextualizes", pageReference: null },
    ],
  },
  {
    claimIdentifier: "CLM-SM-001",
    monumentSlug: "safa-shahouri-masjid",
    claimText:
      "Safa Shahouri Masjid in Ponda was built in 1560 CE by Ibrahim Adil Shah I of Bijapur and is protected by the ASI.",
    evidenceCategory: "government_documentation",
    verificationStatus: "verified",
    epistemicNote: "Confirmed by ASI monument registry and Goa Gazetteer.",
    lastReviewedDate: "2026-12-08",
    sourceLinks: [
      { sourceCode: "SRC-ASI-GOA", relation: "supports", pageReference: null },
      { sourceCode: "SRC-GAZ-1979", relation: "supports", pageReference: null },
    ],
  },
  {
    claimIdentifier: "CLM-UG-001",
    monumentSlug: "usgalimal-rock-engravings",
    claimText:
      "Usgalimal's lateritic engravings are recognized as prehistoric rock art protected by Goa State Archaeology, though absolute dates remain stylistically inferred.",
    evidenceCategory: "archaeological_evidence",
    verificationStatus: "scholarly_interpretation",
    epistemicNote: "Acknowledges chronological uncertainty transparently.",
    lastReviewedDate: "2026-12-08",
    sourceLinks: [{ sourceCode: "SRC-GOA-ARCH", relation: "supports", pageReference: null }],
  },
  {
    claimIdentifier: "CLM-UG-002",
    monumentSlug: "usgalimal-rock-engravings",
    claimText:
      "Nearby village oral memory refers to the Usgalimal laterite shelf as 'Goravancho Pal' (ancestral cattle-herding stones), reflecting enduring local landscape meaning.",
    evidenceCategory: "oral_history",
    verificationStatus: "oral_tradition",
    epistemicNote:
      "Recorded as modern folk nomenclature distinct from prehistoric creation hypotheses.",
    lastReviewedDate: "2026-12-08",
    sourceLinks: [{ sourceCode: "SRC-ORAL-VILLAGE", relation: "supports", pageReference: null }],
  },
  {
    claimIdentifier: "GAP-UG-003",
    monumentSlug: "usgalimal-rock-engravings",
    claimText:
      "Open-air incised laterite rock art at Usgalimal lacks direct radiometric dates, leaving its exact Upper Palaeolithic vs. Mesolithic/Iron Age horizon open.",
    evidenceCategory: "archaeological_evidence",
    verificationStatus: "evidence_gap",
    epistemicNote:
      "Honest epistemic boundary where absolute scientific dating is not yet established.",
    lastReviewedDate: "2026-12-08",
    sourceLinks: [{ sourceCode: "SRC-GOA-ARCH", relation: "contextualizes", pageReference: null }],
  },
  {
    claimIdentifier: "CLM-RM-001",
    monumentSlug: "reis-magos-fort",
    claimText:
      "Reis Magos Fort was erected in 1551 CE on the Verem headland controlling the Mandovi river mouth and is a State Protected Monument.",
    evidenceCategory: "government_documentation",
    verificationStatus: "verified",
    epistemicNote: "Supported by Goa State Archaeology records and Gazetteer.",
    lastReviewedDate: "2026-12-08",
    sourceLinks: [
      { sourceCode: "SRC-GOA-ARCH", relation: "supports", pageReference: null },
      { sourceCode: "SRC-GAZ-1979", relation: "supports", pageReference: null },
    ],
  },
  {
    claimIdentifier: "CLM-SC-001",
    monumentSlug: "se-cathedral-old-goa",
    claimText:
      "Sé Cathedral in Old Goa was begun in 1562, consecrated in 1640, and lost its northern tower in 1776.",
    evidenceCategory: "government_documentation",
    verificationStatus: "verified",
    epistemicNote: "Confirmed in UNESCO World Heritage and ASI records.",
    lastReviewedDate: "2026-12-08",
    sourceLinks: [
      { sourceCode: "SRC-UNESCO-234", relation: "supports", pageReference: null },
      { sourceCode: "SRC-ASI-GOA", relation: "supports", pageReference: null },
    ],
  },
  {
    claimIdentifier: "LIB-001",
    claimText:
      "After Indian independence in 1947, Portugal continued to administer Goa, Daman and Diu and treated them as Portuguese territory, while India maintained that they formed part of India.",
    evidenceCategory: "government_documentation",
    verificationStatus: "verified",
    epistemicNote:
      "The competing sovereignty claims are documented in Indian, Portuguese, and United Nations records from the period.",
    lastReviewedDate: "2026-12-20",
    sourceLinks: [
      { sourceCode: "SRC-INDIA-MEA-1961", relation: "supports", pageReference: null },
      { sourceCode: "SRC-UNSC-1961", relation: "contextualizes", pageReference: null },
    ],
  },
  {
    claimIdentifier: "LIB-002",
    claimText:
      "From 1946 onward, organized civil resistance in Goa included public meetings, satyagraha, arrests, underground political work, journalism, and diaspora diplomacy.",
    evidenceCategory: "secondary_source",
    verificationStatus: "verified",
    epistemicNote:
      "The broad existence and repertoire of the movement are well documented; local episodes and individual participation require record-level verification.",
    lastReviewedDate: "2026-12-20",
    sourceLinks: [
      { sourceCode: "SRC-GAZ-1979", relation: "supports", pageReference: null },
      { sourceCode: "SRC-PINTO-2007", relation: "contextualizes", pageReference: null },
    ],
  },
  {
    claimIdentifier: "LIB-003",
    claimText:
      "On 15 August 1955, Goan satyagrahis attempting peaceful crossings into Portuguese-held territory were among those killed or injured by Portuguese firing; exact casualty totals differ across contemporary accounts.",
    evidenceCategory: "primary_source",
    verificationStatus: "verified",
    epistemicNote:
      "The August 1955 crossings and police/military violence are documented, but casualty totals are source-dependent and must not be stated as a single unqualified figure.",
    lastReviewedDate: "2026-12-20",
    sourceLinks: [
      { sourceCode: "SRC-INDIA-MEA-1961", relation: "supports", pageReference: null },
      { sourceCode: "SRC-UNSC-1961", relation: "contextualizes", pageReference: null },
    ],
  },
  {
    claimIdentifier: "LIB-004",
    claimText:
      "Indian armed forces entered Portuguese-held Goa, Daman and Diu on 17 December 1961 during Operation Vijay; Portuguese forces surrendered on 19 December, ending Portuguese administration.",
    evidenceCategory: "government_documentation",
    verificationStatus: "verified",
    epistemicNote:
      "Dates and sequence are established in Indian official records and contemporary international reporting.",
    lastReviewedDate: "2026-12-20",
    sourceLinks: [
      { sourceCode: "SRC-INDIA-MEA-1961", relation: "supports", pageReference: null },
      { sourceCode: "SRC-GAZ-1979", relation: "supports", pageReference: null },
    ],
  },
  {
    claimIdentifier: "LIB-005",
    claimText:
      "Portugal formally recognized Indian sovereignty over Goa, Daman and Diu by treaty in 1974, following the Carnation Revolution in Portugal.",
    evidenceCategory: "government_documentation",
    verificationStatus: "verified",
    epistemicNote:
      "The 1961 military outcome and the later formal treaty recognition are distinct historical and legal stages.",
    lastReviewedDate: "2026-12-20",
    sourceLinks: [
      { sourceCode: "SRC-INDIA-MEA-1961", relation: "supports", pageReference: null },
      { sourceCode: "SRC-UNSC-1961", relation: "contextualizes", pageReference: null },
    ],
  },
  {
    claimIdentifier: "LIB-006",
    claimText:
      "Goans rejected proposed merger with Maharashtra in the 1967 Opinion Poll, and Goa became a separate Indian state on 30 May 1987.",
    evidenceCategory: "government_documentation",
    verificationStatus: "verified",
    epistemicNote:
      "The Opinion Poll and statehood chronology are established constitutional milestones, distinct from the 1946–1961 liberation struggle.",
    lastReviewedDate: "2026-12-20",
    sourceLinks: [
      { sourceCode: "SRC-GAZ-1979", relation: "contextualizes", pageReference: null },
      { sourceCode: "SRC-GOA-ARCH", relation: "supports", pageReference: null },
    ],
  },
  {
    claimIdentifier: "GAP-LIB-007",
    claimText:
      "Village-level records of individual resistance, suffering, property loss, and memory from the 1946–1961 struggle remain unevenly documented in the sources presently digitized here.",
    evidenceCategory: "oral_history",
    verificationStatus: "evidence_gap",
    epistemicNote:
      "This is an explicit archival gap, not a claim that undocumented experiences did not occur. Community testimony requires consent-based field documentation.",
    lastReviewedDate: "2026-12-20",
    sourceLinks: [
      { sourceCode: "SRC-ORAL-VILLAGE", relation: "contextualizes", pageReference: null },
      { sourceCode: "SRC-GOA-ARCH", relation: "contextualizes", pageReference: null },
    ],
  },
];

export const CURATED_PERSPECTIVES: PerspectiveDossier[] = [
  {
    slug: "old-goa-pre-portuguese-ela",
    title: "Urban Stratigraphy of Old Goa (Ela to Velha Goa)",
    subjectSummary:
      "Examines how 16th-century Jesuit and cathedral precincts in Old Goa overlaid the earlier Bijapur Adil Shahi port city of Ela, and how mid-20th-century conservation changed its appearance.",
    establishedFacts:
      "Before 1510, Ela served as a major Adil Shahi port along the Mandovi River. Basilica of Bom Jesus (1594–1605) and Sé Cathedral (1562–1640) were built within this riverfront core and later conserved under the ASI and UNESCO.",
    openQuestions:
      "How extensively did 16th-century construction reuse earlier structural foundations across non-excavated plots of Velha Goa?",
    claimLinks: [
      { interpretationLabel: "Established Urban Stratigraphy", claimIdentifier: "CLM-OG-001" },
      { interpretationLabel: "20th-Century Conservation Shift", claimIdentifier: "CLM-OG-002" },
      { interpretationLabel: "Unmapped Pre-1510 Subsurface Gap", claimIdentifier: "GAP-OG-003" },
    ],
  },
  {
    slug: "tambdi-surla-survival",
    title: "Why Tambdi Surla Survived Intact",
    subjectSummary:
      "Evaluates geographic isolation, dry-stone basalt joinery, living rural devotion, and missing foundation epigraphy at Goa's oldest surviving stone temple.",
    establishedFacts:
      "Tambdi Surla Mahadeva Temple is constructed of dressed dark basalt without mortar in the 12th–13th century Kadamba–Yadava idiom in forested Sanguem.",
    openQuestions:
      "Which individual Kadamba or Yadava ruler or guild commissioned the temple, and how much did remoteness vs. structural resilience contribute to its survival?",
    claimLinks: [
      { interpretationLabel: "Verified Architectural Baseline", claimIdentifier: "CLM-TS-001" },
      { interpretationLabel: "Scholarly Survival Hypotheses", claimIdentifier: "CLM-TS-004" },
      { interpretationLabel: "Living Rural Oral Tradition", claimIdentifier: "CLM-TS-005" },
      { interpretationLabel: "Missing Foundation Inscription", claimIdentifier: "GAP-TS-006" },
    ],
  },
  {
    slug: "chandor-chandrapura-chronology",
    title: "Chandrapura's Multi-Phase Ancient Capital",
    subjectSummary:
      "Contrasts verified archaeological trench findings at Chandor along the Kushavati River against unresolved internal phasing beneath modern village habitation.",
    establishedFacts:
      "Copper-plate evidence and ASI excavations confirm Early Historic and Kadamba occupation at Chandor (Chandrapura), including brick temple plinths and stone fragments.",
    openQuestions:
      "What are the precise construction dates of subordinate brick phases across unexcavated village compounds?",
    claimLinks: [
      { interpretationLabel: "Excavated Archaeological Evidence", claimIdentifier: "CLM-CH-001" },
      { interpretationLabel: "Unresolved Stratigraphic Phasing", claimIdentifier: "GAP-CH-002" },
    ],
  },
  {
    slug: "usgalimal-petroglyph-dating",
    title: "Chronology & Meaning of the Kushavati Petroglyphs",
    subjectSummary:
      "Distinguishes state archaeological recognition and local folk memory ('Goravancho Pal') from ongoing chronological debate over open-air laterite rock art.",
    establishedFacts:
      "Over one hundred pecked motifs—including bovids, human figures, and a labyrinth—appear on a laterite river shelf at Usgalimal protected by Goa State Archaeology.",
    openQuestions:
      "Whether all motifs belong to a single Mesolithic horizon or accumulated across multiple prehistoric and early pastoral phases.",
    claimLinks: [
      { interpretationLabel: "Scholarly Stylistic Attribution", claimIdentifier: "CLM-UG-001" },
      { interpretationLabel: "Village Oral Nomenclature", claimIdentifier: "CLM-UG-002" },
      { interpretationLabel: "Absence of Direct Radiometric Dates", claimIdentifier: "GAP-UG-003" },
    ],
  },
  {
    slug: "goa-liberation-struggle",
    title: "Liberation Struggle and the End of Portuguese Rule",
    subjectSummary:
      "Examines Goan resistance from the 1940s, the August 1955 border crossings, Operation Vijay in December 1961, treaty recognition, the Opinion Poll, and statehood as connected but legally distinct stages.",
    establishedFacts:
      "Portugal retained Goa, Daman and Diu after Indian independence in 1947. Organized resistance included satyagraha, underground politics, journalism, and diaspora advocacy. Indian forces entered Portuguese-held territory on 17 December 1961, Portuguese forces surrendered on 19 December, Portugal formally recognized Indian sovereignty by treaty in 1974, Goans rejected merger with Maharashtra in the 1967 Opinion Poll, and Goa became a state on 30 May 1987.",
    openQuestions:
      "How can village-level participation, suffering, property loss, and family memory be documented responsibly without converting oral testimony into unverified casualty or participation totals?",
    claimLinks: [
      { interpretationLabel: "Competing Sovereignty Claims", claimIdentifier: "LIB-001" },
      { interpretationLabel: "Organized Resistance Repertoire", claimIdentifier: "LIB-002" },
      { interpretationLabel: "August 1955 Border Crossings", claimIdentifier: "LIB-003" },
      { interpretationLabel: "Operation Vijay Sequence", claimIdentifier: "LIB-004" },
      { interpretationLabel: "Treaty Recognition", claimIdentifier: "LIB-005" },
      { interpretationLabel: "Opinion Poll and Statehood", claimIdentifier: "LIB-006" },
      { interpretationLabel: "Uneven Community Records", claimIdentifier: "GAP-LIB-007" },
    ],
  },
];

export const MONUMENT_RELATIONS_GRAPH: RelationshipEdge[] = [
  {
    sourceSlug: "fort-aguada",
    targetSlug: "reis-magos-fort",
    relationshipType: "Estuarine Defence Pair",
    description:
      "Together with Reis Magos across the Mandovi narrows, Fort Aguada formed an interconnected river-mouth defence corridor.",
    evidenceClaimIdentifier: "CLM-FA-001",
  },
  {
    sourceSlug: "basilica-of-bom-jesus",
    targetSlug: "se-cathedral-old-goa",
    relationshipType: "UNESCO Old Goa Precinct",
    description:
      "Adjacent monumental complexes within the former capital of Velha Goa, inscribed together on the UNESCO World Heritage List in 1986.",
    evidenceClaimIdentifier: "CLM-BJ-001",
  },
  {
    sourceSlug: "chandor-chandrapura-landscape",
    targetSlug: "usgalimal-rock-engravings",
    relationshipType: "Kushavati River Corridor",
    description:
      "Both archaeological landscapes lie within the Kushavati river basin, illustrating deep multi-millennial settlement along inland waterways.",
    evidenceClaimIdentifier: "CLM-UG-001",
  },
  {
    sourceSlug: "safa-shahouri-masjid",
    targetSlug: "basilica-of-bom-jesus",
    relationshipType: "Deccan–Portuguese Frontier Contrast",
    description:
      "Built within decades of each other (1560 CE in inland Ponda under Adil Shahi patronage vs. 1594–1605 in Old Goa), illustrating Goa's divided political geography in the late 16th century.",
    evidenceClaimIdentifier: "CLM-SM-001",
  },
  {
    sourceSlug: "tambdi-surla-mahadeva-temple",
    targetSlug: "usgalimal-rock-engravings",
    relationshipType: "Inland Sanguem Heritage Axis",
    description:
      "Both sites survive in Sanguem's forested inland river valleys, preserving pre-colonial material culture far from coastal urban capitals.",
    evidenceClaimIdentifier: "CLM-TS-001",
  },
];

export const BEFORE_AFTER_COMPARISONS: BeforeAfterComparison[] = [
  {
    id: "basilica-plaster-transformation",
    monumentSlug: "basilica-of-bom-jesus",
    title: "Basilica of Bom Jesus: Lime Plaster vs. Exposed Laterite",
    variant: "basilica_plaster",
    beforeLabel: "Lime-Plastered Exterior (c. 1605–1950s)",
    afterLabel: "Exposed Laterite Masonry (Post-1950s Conservation)",
    historicalChangeSummary:
      "Originally protected against monsoon rain by breathable white shell-lime plaster; mid-20th-century conservation stripped the exterior plaster, revealing the porous red laterite blocks seen today.",
    verificationStatus: "verified",
    sourceCodes: ["SRC-ASI-GOA", "SRC-UNESCO-234"],
  },
  {
    id: "se-cathedral-bell-tower",
    monumentSlug: "se-cathedral-old-goa",
    title: "Sé Cathedral: Twin Towers vs. Single Surviving Tower",
    variant: "cathedral_towers",
    beforeLabel: "Twin-Tower Elevation (1640–1776 CE)",
    afterLabel: "Single Southern Tower (Post-1776 Collapse)",
    historicalChangeSummary:
      "Completed in 1640 with symmetrical northern and southern towers; the northern tower collapsed in 1776, leaving the asymmetrical silhouette preserved under UNESCO protection.",
    verificationStatus: "verified",
    sourceCodes: ["SRC-UNESCO-234", "SRC-ASI-GOA"],
  },
  {
    id: "reis-magos-adaptive-reuse",
    monumentSlug: "reis-magos-fort",
    title: "Reis Magos Fort: Prison Ramparts vs. Restored Heritage Space",
    variant: "reis_magos_reuse",
    beforeLabel: "20th-Century Colonial Prison Ramparts",
    afterLabel: "Restored Heritage Fort & Cultural Center",
    historicalChangeSummary:
      "Erected in 1551 and refortified in 1707, Reis Magos operated as a prison until 1993 before comprehensive conservation reopened its laterite ramparts and galleries to the public.",
    verificationStatus: "verified",
    sourceCodes: ["SRC-GOA-ARCH", "SRC-GAZ-1979"],
  },
];

export const AUDIO_STORY_CHAPTERS: AudioStoryChapter[] = [
  {
    slug: "khazan-tidal-engineering",
    eyebrow: "HYDROLOGICAL HERITAGE",
    title: "Khazan Lands: Goa's Collective Tidal Engineering",
    regionFocus: "Tiswadi, Salcete & Bardez Estuaries",
    durationLabel: "2 min audio essay",
    verificationStatus: "verified",
    summary:
      "Long before stone forts lined Goa's coast, village comunidades engineered earthen bunds and wooden sluice gates to reclaim fertile saline plains from tidal estuaries.",
    transcript: [
      "Along the Mandovi and Zuari estuaries, Goa's oldest large-scale engineering is not built of carved stone, but of mud embankments, mangrove fringes, and wooden sluice gates.",
      "Known as khazan lands, these low-lying agricultural plains were protected by outer bunds (poim) and regulated by counterweighted sluice doors called manos that opened and closed with the tide.",
      "Maintained cooperatively through village gaunkari—later documented in colonial archives as comunidades—khazans balanced monsoon freshwater drainage, rice cultivation, and seasonal fish farming.",
    ],
    relatedMonumentSlugs: ["chandor-chandrapura-landscape", "basilica-of-bom-jesus"],
    sourceCodes: ["SRC-DESOUZA-1979", "SRC-GAZ-1979"],
  },
  {
    slug: "ela-to-velha-goa",
    eyebrow: "URBAN STRATIGRAPHY",
    title: "From Ela to Velha Goa: Layers Beneath the Basilica",
    regionFocus: "Old Goa (Tiswadi)",
    durationLabel: "2 min audio essay",
    verificationStatus: "verified",
    summary:
      "Old Goa's iconic red laterite monuments preserve neither their original white plaster nor the pre-1510 Adil Shahi riverfront streetscapes that stood there first.",
    transcript: [
      "Visitors arriving in Old Goa today encounter red laterite masonry framed by green lawns, yet historical records describe a dense multi-layered port city.",
      "Before 1510, Ela served as a major Bijapur Adil Shahi harbour along the Mandovi River. Later Portuguese ecclesiastical complexes, including the Basilica of Bom Jesus (1594–1605) and Sé Cathedral (1562–1640), rose over that earlier urban core.",
      "Even the Basilica's famous exposed red stone is modern: mid-20th-century conservation stripped its protective lime plaster, permanently changing how the monument appears.",
    ],
    relatedMonumentSlugs: ["basilica-of-bom-jesus", "se-cathedral-old-goa"],
    sourceCodes: ["SRC-DESOUZA-1979", "SRC-UNESCO-234", "SRC-ASI-GOA"],
  },
  {
    slug: "tambdi-surla-stone-without-mortar",
    eyebrow: "SAHYADRI ARCHITECTURE",
    title: "Stone Without Mortar: Inside Tambdi Surla",
    regionFocus: "Sanguem (Western Ghats Foothills)",
    durationLabel: "2 min audio essay",
    verificationStatus: "scholarly_interpretation",
    summary:
      "Carved from dark basalt in the 12th–13th century Kadamba–Yadava idiom, Tambdi Surla survived centuries of monsoon humidity and coastal conflict without mortar.",
    transcript: [
      "Deep inside the Bhagwan Mahaveer Sanctuary in Sanguem stands Goa's oldest surviving intact stone temple, built from finely dressed dark basalt without lime mortar.",
      "Its stepped pyramidal shikhara and interlocking courses shed heavy Western Ghats monsoon rain while resting directly on load-bearing sanctum walls.",
      "Because no foundation inscription survives, historians evaluate both its secluded forest setting and dry-stone resilience when explaining why it endured intact while coastal temples fell.",
    ],
    relatedMonumentSlugs: ["tambdi-surla-mahadeva-temple", "usgalimal-rock-engravings"],
    sourceCodes: ["SRC-ASI-GOA", "SRC-GAZ-1979", "SRC-MORAES-1931"],
  },
  {
    slug: "karepan-and-balcao",
    eyebrow: "DOMESTIC CRAFT",
    title: "Karepan & Balcão: Designing for the Southwest Monsoon",
    regionFocus: "Chandor, Loutolim, Fontainhas & Assagao",
    durationLabel: "2 min audio essay",
    verificationStatus: "verified",
    summary:
      "Vernacular and Indo-Portuguese Goan homes adapted local laterite, coastal oyster shells, and shaded masonry porches to tropical rain and neighborhood social life.",
    transcript: [
      "Goa's domestic architecture reveals as much cultural history as its forts and cathedrals, combining steep terracotta-tiled eaves with thick breathable laterite walls.",
      "Where glass was scarce or glaring in tropical sun, artisans mounted thin translucent windowpane oyster shells—locally called karepan—into timber shutters to diffuse daylight.",
      "Out front, the shaded balcão porch bridged private family courtyards (rajangan) and village lanes, turning monsoon shelter into a space for daily conversation.",
    ],
    relatedMonumentSlugs: ["chandor-chandrapura-landscape"],
    sourceCodes: ["SRC-GAZ-1979", "SRC-ORAL-VILLAGE"],
  },
];
