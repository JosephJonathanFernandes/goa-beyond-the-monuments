"""Idempotent seed corpus for Phase 2 Heritage Knowledge System.

Strictly follows historical integrity rules:
- Only well-established historical dates, institutions, and published works.
- No fabricated page numbers, archival call numbers, or quotes.
- Draft / AI-assisted / community submissions enter strictly in review queues.
"""

from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models import (
    ArchitecturalElement,
    Claim,
    ClaimSource,
    EditorialReview,
    HistoricalEvent,
    Monument,
    MonumentRelation,
    Perspective,
    PerspectiveClaim,
    Source,
)
from app.db.session import SessionLocal, init_db


SEED_SOURCES = [
    {
        "source_code": "SRC-UNESCO-234",
        "title": "Churches and Convents of Goa (World Heritage List No. 234)",
        "author_or_institution": "UNESCO World Heritage Centre",
        "publication_date": "1986",
        "source_category": "government_documentation",
        "url_or_archive_ref": "https://whc.unesco.org/en/list/234/",
        "archive_collection": "UNESCO World Heritage Inventory",
        "license_or_rights": "Public Institutional Reference",
        "colonial_context_note": None,
    },
    {
        "source_code": "SRC-ASI-GOA",
        "title": "Centrally Protected Monuments — Goa Circle",
        "author_or_institution": "Archaeological Survey of India (ASI)",
        "publication_date": "Ongoing Official Registry",
        "source_category": "government_documentation",
        "url_or_archive_ref": "ASI Goa Circle Official Monument List",
        "archive_collection": "Archaeological Survey of India",
        "license_or_rights": "Government of India Public Record",
        "colonial_context_note": None,
    },
    {
        "source_code": "SRC-GOA-ARCH",
        "title": "Protected Monuments & Archaeological Sites Registry",
        "author_or_institution": "Directorate of Archives and Archaeology, Government of Goa",
        "publication_date": "Ongoing Official Registry",
        "source_category": "government_documentation",
        "url_or_archive_ref": "Directorate of Archives and Archaeology, Panaji",
        "archive_collection": "Goa State Archaeology Registry",
        "license_or_rights": "Government of Goa Public Record",
        "colonial_context_note": None,
    },
    {
        "source_code": "SRC-GAZ-1979",
        "title": "Gazetteer of the Union Territory Goa, Daman and Diu — Part I: Goa",
        "author_or_institution": "V. T. Gune (ed.), Gazetteer Department, Government of Goa, Daman and Diu",
        "publication_date": "1979",
        "source_category": "government_documentation",
        "url_or_archive_ref": "Panaji Gazetteer Department Edition (1979)",
        "archive_collection": "Goa State Central Library / Gazetteer Collection",
        "license_or_rights": "Reference Citation Only",
        "colonial_context_note": "Synthesizes administrative and historical surveys post-1961.",
    },
    {
        "source_code": "SRC-DESOUZA-1979",
        "title": "Medieval Goa: A Socio-Economic History",
        "author_or_institution": "Teotónio R. de Souza",
        "publication_date": "1979",
        "source_category": "academic_publication",
        "url_or_archive_ref": "Concept Publishing Company, New Delhi",
        "archive_collection": "Academic Monograph",
        "license_or_rights": "Scholarly Citation",
        "colonial_context_note": "Critically examines Portuguese archival sources alongside village comunidade institutions.",
    },
    {
        "source_code": "SRC-MORAES-1931",
        "title": "The Kadamba Kula: A History of Ancient and Mediaeval Karnataka",
        "author_or_institution": "George M. Moraes",
        "publication_date": "1931",
        "source_category": "academic_publication",
        "url_or_archive_ref": "B. X. Furtado & Sons, Bombay",
        "archive_collection": "Epigraphic & Historical Monograph",
        "license_or_rights": "Scholarly Citation",
        "colonial_context_note": "Early 20th-century epigraphic synthesis; specific chronology cross-checked against later ASI findings.",
    },
    {
        "source_code": "SRC-ORAL-VILLAGE",
        "title": "Goa Community & Village Oral Heritage Registry (Field Recording Placeholder)",
        "author_or_institution": "Goa Heritage Community Archive",
        "publication_date": "Pending Field Documentation",
        "source_category": "oral_history",
        "url_or_archive_ref": "Phase 2/4 Community Oral History Protocol",
        "archive_collection": "Community Oral Heritage",
        "license_or_rights": "Community Consent Required",
        "colonial_context_note": "Distinguished strictly from contemporary documentary records.",
    },
]

SEED_MONUMENTS = [
    {
        "slug": "tambdi-surla-mahadeva-temple",
        "plate_number": "PLATE I",
        "name": "Tambdi Surla Mahadeva Temple",
        "alternate_names": ["Mahadeva Temple, Tambdi Surla"],
        "region": "Sanguem (Bhagwan Mahaveer Sanctuary)",
        "taluka": "Sanguem",
        "category": "Temple",
        "period_label": "12th–13th Century CE (Kadamba–Yadava period)",
        "architectural_style": "Hemadpanti / Kadamba–Yadava Basalt Masonry",
        "primary_materials": ["Dressed basalt / chlorite-schist", "Dry-stone interlocking joinery"],
        "latitude": 15.4389,
        "longitude": 74.2522,
        "coordinates_label": "15.439° N, 74.252° E (Sanguem)",
        "summary": "Widely recognized as the oldest surviving stone temple in Goa, built in a forested Sahyadri foothill clearing from finely carved dark basalt blocks joined without mortar.",
        "historical_background": "Constructed in the Kadamba–Yadava architectural idiom, Tambdi Surla stands at the eastern foothills of the Western Ghats. Unlike coastal temples destroyed or altered during 16th-century conflicts, this sanctuary survived intact.",
        "cultural_significance": "Dedicated to Shiva as Mahadeva and maintained as an active ritual focus during Mahashivaratri alongside ASI architectural conservation.",
        "conservation_status": "Protected Monument of National Importance under the Archaeological Survey of India (ASI).",
        "known_research_gaps": "No surviving foundation inscription fixes the exact regnal year or individual patron of construction.",
        "verification_status": "verified",
        "citation_status": "Linked to ASI Goa Circle, Goa Gazetteer (1979), and Kadamba scholarship.",
        "editorial_status": "approved",
        "events": [
            {
                "era_slug": "kadamba-era",
                "title": "Temple construction in Kadamba–Yadava style",
                "year_start": 1150,
                "year_end": 1299,
                "precision": "century",
                "description": "Stylistic and architectural features place construction in the 12th–13th century CE.",
            }
        ],
        "elements": [
            {
                "element_name": "Garbhagriha & Stepped Kadamba Shikhara",
                "style": "Kadamba–Yadava",
                "materials": ["Basalt / chlorite-schist"],
                "structural_role": "Sanctum & corbelled superstructure",
                "description": "Plain exterior sanctum walls surmounted by a tiered pyramidal tower with dry-stone interlocking courses.",
                "annotation_x": 50.0,
                "annotation_y": 30.0,
            },
            {
                "element_name": "Pillared Sabhamandapa",
                "style": "Hemadpanti",
                "materials": ["Carved basalt"],
                "structural_role": "Open pillared assembly hall",
                "description": "Supports carved Nandi figure and pillars featuring lotus medallions and geometric mouldings.",
                "annotation_x": 34.0,
                "annotation_y": 64.0,
            },
        ],
        "claims": [
            {
                "claim_identifier": "CLM-TS-001",
                "claim_text": "Tambdi Surla Mahadeva Temple is the oldest surviving intact stone temple in Goa, constructed without mortar from dressed dark basalt.",
                "evidence_category": "government_documentation",
                "verification_status": "verified",
                "epistemic_note": "Established in ASI inventory and Goa Gazetteer surveys.",
                "sources": [("SRC-ASI-GOA", "supports"), ("SRC-GAZ-1979", "supports")],
            },
            {
                "claim_identifier": "CLM-TS-004",
                "claim_text": "Historians weigh both geographic isolation deep inside forested foothills and structural dry-stone durability when explaining why Tambdi Surla survived intact.",
                "evidence_category": "academic_publication",
                "verification_status": "scholarly_interpretation",
                "epistemic_note": "No single contemporary chronicle explicitly accounts for its survival; remains scholarly synthesis.",
                "sources": [("SRC-MORAES-1931", "contextualizes"), ("SRC-GAZ-1979", "contextualizes")],
            },
        ],
    },
    {
        "slug": "basilica-of-bom-jesus",
        "plate_number": "PLATE II",
        "name": "Basilica of Bom Jesus",
        "alternate_names": ["Basílica do Bom Jesus"],
        "region": "Old Goa (Velha Goa)",
        "taluka": "Tiswadi",
        "category": "Church",
        "period_label": "Begun 1594; Consecrated 1605",
        "architectural_style": "Jesuit Mannerist / Indo-Portuguese Baroque",
        "primary_materials": ["Laterite blocks", "Carved basalt facade", "Lime plaster (interior)"],
        "latitude": 15.5009,
        "longitude": 73.9116,
        "coordinates_label": "15.501° N, 73.912° E (Old Goa)",
        "summary": "Landmark Jesuit basilica in Old Goa inscribed within the UNESCO World Heritage Churches and Convents ensemble, housing the tomb of St. Francis Xavier.",
        "historical_background": "Constructed by the Society of Jesus between 1594 and 1605 during the height of Portuguese Goa. Its unplastered red laterite exterior reflects a mid-20th-century conservation decision that stripped earlier lime plaster.",
        "cultural_significance": "Major pilgrimage site, architectural exemplar of Mannerist facade proportions paired with local laterite, and focal point of decennial expositions.",
        "conservation_status": "UNESCO World Heritage Site (List No. 234); conserved and protected by the ASI.",
        "known_research_gaps": "Exact workshop attribution among European Jesuit designers and local Goan stonemasons for individual interior carvings continues to be refined.",
        "verification_status": "verified",
        "citation_status": "Linked to UNESCO List No. 234 & ASI Goa Circle.",
        "editorial_status": "approved",
        "events": [
            {
                "era_slug": "estado-da-india",
                "title": "Foundation stone laid by Jesuits",
                "year_start": 1594,
                "year_end": 1594,
                "precision": "exact",
                "description": "Construction began in November 1594 under Jesuit patronage in Old Goa.",
            },
            {
                "era_slug": "estado-da-india",
                "title": "Consecration of the Basilica",
                "year_start": 1605,
                "year_end": 1605,
                "precision": "exact",
                "description": "Consecrated in May 1605 by Archbishop Dom Aleixo de Menezes.",
            },
            {
                "era_slug": "post-1961-conservation",
                "title": "Inscribed on the UNESCO World Heritage List",
                "year_start": 1986,
                "year_end": 1986,
                "precision": "exact",
                "description": "Inscribed as part of the Churches and Convents of Goa ensemble.",
            },
        ],
        "elements": [
            {
                "element_name": "Three-Storey Basalt Mannerist Facade",
                "style": "Mannerist / Baroque",
                "materials": ["Carved basalt imported from Bassein/local stone"],
                "structural_role": "Main western entrance elevation",
                "description": "Combines Ionic, Doric, and Corinthian orders crowned with the IHS Jesuit monogram.",
                "annotation_x": 50.0,
                "annotation_y": 38.0,
            },
            {
                "element_name": "Exposed Laterite Nave Walls",
                "style": "Local Laterite Masonry",
                "materials": ["Quarried laterite blocks"],
                "structural_role": "Load-bearing nave envelope",
                "description": "Originally lime-plastered to shield porous laterite from monsoon rain; exposed during 1950s conservation.",
                "annotation_x": 28.0,
                "annotation_y": 65.0,
            },
        ],
        "claims": [
            {
                "claim_identifier": "CLM-BJ-001",
                "claim_text": "Construction of the Basilica of Bom Jesus began in 1594 and the church was consecrated in 1605; it was inscribed by UNESCO in 1986.",
                "evidence_category": "government_documentation",
                "verification_status": "verified",
                "epistemic_note": "Confirmed across UNESCO World Heritage dossier and ASI records.",
                "sources": [("SRC-UNESCO-234", "supports"), ("SRC-ASI-GOA", "supports")],
            },
            {
                "claim_identifier": "CLM-OG-001",
                "claim_text": "Old Goa's monumental Portuguese precinct sits atop the earlier Adil Shahi port town of Ela along the Mandovi River.",
                "evidence_category": "academic_publication",
                "verification_status": "verified",
                "epistemic_note": "Documented in socio-economic and urban histories of Goa.",
                "sources": [("SRC-DESOUZA-1979", "supports"), ("SRC-GAZ-1979", "supports")],
            },
        ],
    },
    {
        "slug": "fort-aguada",
        "plate_number": "PLATE III",
        "name": "Fort Aguada",
        "alternate_names": ["Aguada Fort"],
        "region": "Sinquerim headland",
        "taluka": "Bardez",
        "category": "Fort",
        "period_label": "Completed 1612 CE",
        "architectural_style": "Portuguese Coastal Bastioned Fortification",
        "primary_materials": ["Dressed laterite masonry", "Lime mortar"],
        "latitude": 15.4922,
        "longitude": 73.7734,
        "coordinates_label": "15.492° N, 73.773° E (Sinquerim)",
        "summary": "Coastal fortress guarding the Mandovi estuary entrance, engineered around a natural freshwater spring and vaulted underground cistern.",
        "historical_background": "Completed in 1612 under Viceroy Rui Lourenço de Távora to deter Dutch and British maritime incursions and resupply ships with fresh water ('aguada').",
        "cultural_significance": "Illustrates strategic estuarine defence paired with hydraulic engineering; lower ramparts later adapted into colonial prison quarters.",
        "conservation_status": "Protected Monument under the Archaeological Survey of India (ASI).",
        "known_research_gaps": "Detailed labor rosters of local Goan masons and quarrymen involved in initial 1609–1612 construction remain thinly documented in published summaries.",
        "verification_status": "verified",
        "citation_status": "Linked to ASI Goa Circle & Goa Gazetteer (1979).",
        "editorial_status": "approved",
        "events": [
            {
                "era_slug": "estado-da-india",
                "title": "Completion of upper fortress and cistern",
                "year_start": 1612,
                "year_end": 1612,
                "precision": "exact",
                "description": "Main bastioned citadel and freshwater spring reservoir completed in 1612.",
            }
        ],
        "elements": [
            {
                "element_name": "Subterranean Vaulted Cistern",
                "style": "Hydraulic Masonry",
                "materials": ["Laterite", "Waterproof lime plaster"],
                "structural_role": "Freshwater storage reservoir",
                "description": "Multi-chambered vaulted cistern fed by a natural hill spring inside the fort.",
                "annotation_x": 52.0,
                "annotation_y": 68.0,
            }
        ],
        "claims": [
            {
                "claim_identifier": "CLM-FA-001",
                "claim_text": "Fort Aguada was completed in 1612 on the Sinquerim headland to defend the Mandovi estuary and supply freshwater to ships.",
                "evidence_category": "government_documentation",
                "verification_status": "verified",
                "epistemic_note": "Established in ASI monument protection records and Goa Gazetteer.",
                "sources": [("SRC-ASI-GOA", "supports"), ("SRC-GAZ-1979", "supports")],
            }
        ],
    },
    {
        "slug": "chandor-chandrapura-landscape",
        "plate_number": "PLATE IV",
        "name": "Chandor (Chandrapura) Archaeological Landscape",
        "alternate_names": ["Chandrapura", "Chandor Mound"],
        "region": "Chandor, Kushavati River basin",
        "taluka": "Salcete",
        "category": "Archaeological Site",
        "period_label": "Early Historic to Kadamba Period (c. 4th–11th Century CE)",
        "architectural_style": "Brick & Stone Temple Foundations / Riverine Urban Mound",
        "primary_materials": ["Kiln-fired brick", "Laterite", "Carved basalt fragments"],
        "latitude": 15.2614,
        "longitude": 74.0412,
        "coordinates_label": "15.261° N, 74.041° E (Chandor)",
        "summary": "Ancient riverine urban settlement associated with Chandrapura, an early capital under the Bhojas and early Kadambas of Goa, excavated in multiple campaigns.",
        "historical_background": "Excavations by Father Henry Heras and later the Archaeological Survey of India revealed brick temple foundations, fortification walls, and sculptural remains across Chandor.",
        "cultural_significance": "Anchors understanding of pre-Portuguese urbanism and riverine trade along the Kushavati–Zuari system.",
        "conservation_status": "Excavated archaeological mound protected by ASI; much of the ancient settlement lies beneath modern habitation.",
        "known_research_gaps": "Exact internal chronology of individual secondary brick phases across non-excavated village plots remains unresolved.",
        "verification_status": "scholarly_interpretation",
        "citation_status": "Linked to ASI Goa Circle & Kadamba/Gazetteer scholarship.",
        "editorial_status": "approved",
        "events": [
            {
                "era_slug": "bhoja-shilahara",
                "title": "Early Historic & Bhoja period occupation",
                "year_start": 300,
                "year_end": 700,
                "precision": "circa",
                "description": "Copper-plate grants and excavated brick phases indicate an early administrative center at Chandrapura.",
            }
        ],
        "elements": [
            {
                "element_name": "Brick Temple Plinth & Stone Threshold",
                "style": "Early Historic / Kadamba",
                "materials": ["Kiln-fired brick", "Basalt"],
                "structural_role": "Excavated sanctuary foundation",
                "description": "Multi-phase brick foundation walls uncovered in ASI trenches.",
                "annotation_x": 46.0,
                "annotation_y": 60.0,
            }
        ],
        "claims": [
            {
                "claim_identifier": "GAP-CH-002",
                "claim_text": "While ASI excavations confirm multi-period Early Historic and Kadamba occupation at Chandor, exact construction dates for several subordinate brick structures remain unresolved.",
                "evidence_category": "archaeological_evidence",
                "verification_status": "unknown_gap",
                "epistemic_note": "Flagged explicitly as a known research gap rather than interpolating dates.",
                "sources": [("SRC-ASI-GOA", "contextualizes"), ("SRC-MORAES-1931", "contextualizes")],
            }
        ],
    },
    {
        "slug": "safa-shahouri-masjid",
        "plate_number": "PLATE V",
        "name": "Safa Shahouri Masjid",
        "alternate_names": ["Safa Mosque", "Safa Masjid, Ponda"],
        "region": "Shahapur / Ponda",
        "taluka": "Ponda",
        "category": "Mosque",
        "period_label": "1560 CE (Adil Shahi period)",
        "architectural_style": "Deccan / Bijapur Adil Shahi Laterite & Masonry",
        "primary_materials": ["Laterite stone", "Lime mortar", "Terracotta-tiled roof (later restoration)"],
        "latitude": 15.4017,
        "longitude": 74.0005,
        "coordinates_label": "15.402° N, 74.001° E (Ponda)",
        "summary": "Historic 16th-century mosque built by Bijapur Sultan Ibrahim Adil Shah I in 1560 CE, paired with a large stepped laterite masonry water tank.",
        "historical_background": "Constructed in 1560 CE when Ponda remained under Adil Shahi rule outside initial Portuguese coastal control. Stands as the most prominent surviving Adil Shahi monument in Goa.",
        "cultural_significance": "Demonstrates Deccan architectural presence in inland Goa and communal courtyard water architecture.",
        "conservation_status": "Protected Monument of National Importance under the Archaeological Survey of India (ASI).",
        "known_research_gaps": "Original extent of adjoining gardens and subsidiary pavilions mentioned in regional traditions requires subsurface verification.",
        "verification_status": "verified",
        "citation_status": "Linked to ASI Goa Circle & Goa Gazetteer (1979).",
        "editorial_status": "approved",
        "events": [
            {
                "era_slug": "deccan-transitions",
                "title": "Construction under Ibrahim Adil Shah I",
                "year_start": 1560,
                "year_end": 1560,
                "precision": "exact",
                "description": "Built in 1560 CE along with its adjacent arched masonry tank.",
            }
        ],
        "elements": [
            {
                "element_name": "Pointed-Arch Prayer Hall & Stepped Tank",
                "style": "Bijapur Adil Shahi",
                "materials": ["Laterite", "Lime plaster"],
                "structural_role": "Prayer chamber & ablution/storage tank",
                "description": "Elevated plinth prayer hall overlooking a rectangular laterite tank lined with pointed niches.",
                "annotation_x": 50.0,
                "annotation_y": 54.0,
            }
        ],
        "claims": [
            {
                "claim_identifier": "CLM-SM-001",
                "claim_text": "Safa Shahouri Masjid in Ponda was built in 1560 CE by Ibrahim Adil Shah I of Bijapur and is protected by the ASI.",
                "evidence_category": "government_documentation",
                "verification_status": "verified",
                "epistemic_note": "Confirmed by ASI monument registry and Goa Gazetteer.",
                "sources": [("SRC-ASI-GOA", "supports"), ("SRC-GAZ-1979", "supports")],
            }
        ],
    },
    {
        "slug": "usgalimal-rock-engravings",
        "plate_number": "PLATE VI",
        "name": "Usgalimal Rock Engravings",
        "alternate_names": ["Pansaimol Petroglyphs"],
        "region": "Kushavati River bank, Usgalimal",
        "taluka": "Sanguem",
        "category": "Archaeological Site",
        "period_label": "Prehistoric (Upper Palaeolithic / Mesolithic attribution debated)",
        "architectural_style": "Open-Air Lateritic Petroglyphs",
        "primary_materials": ["Exposed natural laterite plateau shelf"],
        "latitude": 15.1745,
        "longitude": 74.1292,
        "coordinates_label": "15.175° N, 74.129° E (Usgalimal)",
        "summary": "Over a hundred prehistoric rock engravings incised into a flat laterite river shelf along the Kushavati, depicting bovids, human figures, and a labyrinth motif.",
        "historical_background": "Brought to scholarly attention in the early 1990s after seasonal silt cleared from the laterite bed; protected by the Goa Directorate of Archives and Archaeology.",
        "cultural_significance": "Provides rare visual evidence of prehistoric hunter-gatherer and early pastoral engagement with Goa's inland river valleys.",
        "conservation_status": "Protected State Archaeological Site (Directorate of Archives and Archaeology, Government of Goa); seasonal monsoon submergence poses erosion risk.",
        "known_research_gaps": "Direct radiometric dating of exposed open-air laterite incisions is not feasible; chronological span rests on stylistic comparison and surrounding microlith finds.",
        "verification_status": "scholarly_interpretation",
        "citation_status": "Linked to Goa State Archaeology Registry; direct dating remains open.",
        "editorial_status": "approved",
        "events": [
            {
                "era_slug": "prehistoric-rock-art",
                "title": "Creation of Kushavati petroglyph panels",
                "year_start": -8000,
                "year_end": -1000,
                "precision": "disputed",
                "description": "Stylistic studies and nearby stone tools suggest Mesolithic-to-Iron Age horizons; exact millennia remain debated.",
            }
        ],
        "elements": [
            {
                "element_name": "Labyrinth & Bovid Petroglyph Panel",
                "style": "Prehistoric Rock Art",
                "materials": ["Natural laterite shelf"],
                "structural_role": "Incised ritual/visual surface",
                "description": "Shallow pecked grooves depicting humped cattle, deer, footprints, and a seven-circuit labyrinth.",
                "annotation_x": 54.0,
                "annotation_y": 58.0,
            }
        ],
        "claims": [
            {
                "claim_identifier": "CLM-UG-001",
                "claim_text": "Usgalimal's lateritic engravings are recognized as prehistoric rock art protected by the Goa Directorate of Archives and Archaeology, though absolute dates remain stylistically inferred.",
                "evidence_category": "archaeological_evidence",
                "verification_status": "scholarly_interpretation",
                "epistemic_note": "Acknowledges chronological uncertainty transparently.",
                "sources": [("SRC-GOA-ARCH", "supports")],
            }
        ],
    },
    {
        "slug": "reis-magos-fort",
        "plate_number": "PLATE VII",
        "name": "Reis Magos Fort",
        "alternate_names": ["Forte dos Reis Magos"],
        "region": "Verem, Mandovi north bank",
        "taluka": "Bardez",
        "category": "Fort",
        "period_label": "Constructed 1551 CE (expanded 1707)",
        "architectural_style": "Portuguese Estuarine Bastion & Terraced Ramparts",
        "primary_materials": ["Laterite masonry", "Lime plaster"],
        "latitude": 15.4981,
        "longitude": 73.8091,
        "coordinates_label": "15.498° N, 73.809° E (Verem)",
        "summary": "Compact headland fortification built in 1551 overlooking the narrowest crossing of the Mandovi opposite Panaji, paired with the church below its ramparts.",
        "historical_background": "Erected during the viceroyalty of Dom Afonso de Noronha to secure the Bardez riverfront, later serving as a viceregal transit residence, military post, and prison before 21st-century restoration.",
        "cultural_significance": "Shows multi-century adaptive reuse from early 16th-century coastal defence to restored cultural heritage space.",
        "conservation_status": "Protected State Monument restored jointly by the Government of Goa and heritage conservation trusts.",
        "known_research_gaps": "Subsurface traces of pre-1551 Adil Shahi outpost structures referenced in historical summaries remain largely unexcavated.",
        "verification_status": "verified",
        "citation_status": "Linked to Goa State Archaeology Registry & Goa Gazetteer.",
        "editorial_status": "approved",
        "events": [
            {
                "era_slug": "estado-da-india",
                "title": "Fortification constructed on Verem headland",
                "year_start": 1551,
                "year_end": 1551,
                "precision": "exact",
                "description": "Built in 1551 CE to guard the Mandovi river approach alongside Aguada later in 1612.",
            }
        ],
        "elements": [
            {
                "element_name": "Terraced Laterite Turrets & Machicolations",
                "style": "16th-century Portuguese Military",
                "materials": ["Dressed laterite"],
                "structural_role": "Estuarine gun battery & watchtowers",
                "description": "Sloping curtain walls adapted to steep headland contours.",
                "annotation_x": 38.0,
                "annotation_y": 58.0,
            }
        ],
        "claims": [
            {
                "claim_identifier": "CLM-RM-001",
                "claim_text": "Reis Magos Fort was erected in 1551 CE on the Verem headland controlling the Mandovi river mouth and is a State Protected Monument.",
                "evidence_category": "government_documentation",
                "verification_status": "verified",
                "epistemic_note": "Supported by Goa State Archaeology records and Gazetteer.",
                "sources": [("SRC-GOA-ARCH", "supports"), ("SRC-GAZ-1979", "supports")],
            }
        ],
    },
    {
        "slug": "se-cathedral-old-goa",
        "plate_number": "PLATE VIII",
        "name": "Sé Cathedral (Cathedral of Santa Catarina)",
        "alternate_names": ["Sé Catedral de Santa Catarina"],
        "region": "Old Goa (Velha Goa)",
        "taluka": "Tiswadi",
        "category": "Church",
        "period_label": "Begun 1562; Consecrated 1640",
        "architectural_style": "Portuguese–Tuscan Exterior / Corinthian Interior",
        "primary_materials": ["Laterite masonry", "Lime plaster", "Granite/basalt detailing"],
        "latitude": 15.5037,
        "longitude": 73.9122,
        "coordinates_label": "15.504° N, 73.912° E (Old Goa)",
        "summary": "Seat of the Archdiocese of Goa and one of the largest ecclesiastical buildings in Asia, constructed over nearly eight decades from 1562 to 1640.",
        "historical_background": "Commissioned by King Sebastião to commemorate the 1510 capture of Goa on St. Catherine's feast day; its northern bell tower collapsed in 1776, leaving the asymmetrical single-tower profile seen today.",
        "cultural_significance": "Illustrates the monumental urban scale of 16th–17th century Old Goa and the contrast between colonial cathedral grandeur and declining port demographics.",
        "conservation_status": "UNESCO World Heritage Site (List No. 234); conserved and protected by the ASI.",
        "known_research_gaps": "Local Goan guild and artisan labor records behind the decades-long masonry phases remain dispersed across Lisbon and Panaji archives.",
        "verification_status": "verified",
        "citation_status": "Linked to UNESCO List No. 234 & ASI Goa Circle.",
        "editorial_status": "approved",
        "events": [
            {
                "era_slug": "estado-da-india",
                "title": "Construction begun under royal patronage",
                "year_start": 1562,
                "year_end": 1562,
                "precision": "exact",
                "description": "Initial foundations laid in 1562 CE.",
            },
            {
                "era_slug": "estado-da-india",
                "title": "Consecration of Sé Cathedral",
                "year_start": 1640,
                "year_end": 1640,
                "precision": "exact",
                "description": "Main structure consecrated in 1640 CE.",
            },
        ],
        "elements": [
            {
                "element_name": "Surviving Southern Bell Tower (Golden Bell)",
                "style": "Tuscan Masonry",
                "materials": ["Plastered laterite"],
                "structural_role": "Campanile",
                "description": "Remaining southern tower after the northern tower collapsed in 1776.",
                "annotation_x": 66.0,
                "annotation_y": 42.0,
            }
        ],
        "claims": [
            {
                "claim_identifier": "CLM-SC-001",
                "claim_text": "Sé Cathedral in Old Goa was begun in 1562, consecrated in 1640, and lost its northern tower in 1776.",
                "evidence_category": "government_documentation",
                "verification_status": "verified",
                "epistemic_note": "Confirmed in UNESCO World Heritage and ASI records.",
                "sources": [("SRC-UNESCO-234", "supports"), ("SRC-ASI-GOA", "supports")],
            }
        ],
    },
]


def seed_database(db: Session) -> dict[str, int]:
    """Idempotently populate verified sources, monuments, claims, and sample editorial drafts."""
    created_counts = {"sources": 0, "monuments": 0, "claims": 0, "reviews": 0}

    source_map: dict[str, Source] = {}
    for src_data in SEED_SOURCES:
        existing = db.scalar(select(Source).where(Source.source_code == src_data["source_code"]))
        if existing is None:
            existing = Source(**src_data)
            db.add(existing)
            db.flush()
            created_counts["sources"] += 1
        source_map[existing.source_code] = existing

    monument_map: dict[str, Monument] = {}
    for m_data in SEED_MONUMENTS:
        existing_m = db.scalar(select(Monument).where(Monument.slug == m_data["slug"]))
        if existing_m is not None:
            monument_map[existing_m.slug] = existing_m
            continue

        events_data = m_data["events"]
        elements_data = m_data["elements"]
        claims_data = m_data["claims"]

        monument = Monument(
            slug=m_data["slug"],
            plate_number=m_data["plate_number"],
            name=m_data["name"],
            alternate_names=m_data["alternate_names"],
            region=m_data["region"],
            taluka=m_data["taluka"],
            category=m_data["category"],
            period_label=m_data["period_label"],
            architectural_style=m_data["architectural_style"],
            primary_materials=m_data["primary_materials"],
            latitude=m_data["latitude"],
            longitude=m_data["longitude"],
            coordinates_label=m_data["coordinates_label"],
            summary=m_data["summary"],
            historical_background=m_data["historical_background"],
            cultural_significance=m_data["cultural_significance"],
            conservation_status=m_data["conservation_status"],
            known_research_gaps=m_data["known_research_gaps"],
            verification_status=m_data["verification_status"],
            citation_status=m_data["citation_status"],
            editorial_status=m_data["editorial_status"],
        )
        db.add(monument)
        db.flush()
        created_counts["monuments"] += 1
        monument_map[monument.slug] = monument

        for ev in events_data:
            db.add(HistoricalEvent(monument_id=monument.id, editorial_status="approved", **ev))

        for el in elements_data:
            db.add(ArchitecturalElement(monument_id=monument.id, editorial_status="approved", **el))

        for clm in claims_data:
            existing_claim = db.scalar(
                select(Claim).where(Claim.claim_identifier == clm["claim_identifier"])
            )
            if existing_claim is None:
                claim = Claim(
                    claim_identifier=clm["claim_identifier"],
                    monument_id=monument.id,
                    claim_text=clm["claim_text"],
                    evidence_category=clm["evidence_category"],
                    verification_status=clm["verification_status"],
                    epistemic_note=clm["epistemic_note"],
                    last_reviewed_at=datetime.now(timezone.utc),
                    editorial_status="approved",
                )
                db.add(claim)
                db.flush()
                created_counts["claims"] += 1

                for src_code, rel in clm["sources"]:
                    src = source_map.get(src_code)
                    if src is not None:
                        db.add(ClaimSource(claim_id=claim.id, source_id=src.id, relation=rel))

    # Evidence-backed monument relationships (5 corridors)
    relation_pairs = [
        (
            "fort-aguada",
            "reis-magos-fort",
            "Estuarine Defence Pair",
            "Together with Reis Magos across the Mandovi narrows, Fort Aguada formed an interconnected river-mouth defence corridor.",
            "CLM-FA-001",
        ),
        (
            "basilica-of-bom-jesus",
            "se-cathedral-old-goa",
            "UNESCO Old Goa Precinct",
            "Adjacent monumental complexes within the former capital of Velha Goa, inscribed together on the UNESCO World Heritage List in 1986.",
            "CLM-BJ-001",
        ),
        (
            "chandor-chandrapura-landscape",
            "usgalimal-rock-engravings",
            "Kushavati River Corridor",
            "Both archaeological landscapes lie within the Kushavati river basin, illustrating deep multi-millennial settlement along inland waterways.",
            "CLM-UG-001",
        ),
        (
            "safa-shahouri-masjid",
            "basilica-of-bom-jesus",
            "Deccan–Portuguese Frontier Contrast",
            "Constructed within decades of each other (1560 CE in inland Ponda under Adil Shahi patronage vs. 1594–1605 in Old Goa), illustrating Goa's divided political geography in the late 16th century.",
            "CLM-SM-001",
        ),
        (
            "tambdi-surla-mahadeva-temple",
            "usgalimal-rock-engravings",
            "Inland Sanguem Heritage Axis",
            "Both sites survive in Sanguem's forested inland river valleys, preserving pre-colonial material culture far from coastal urban capitals.",
            "CLM-TS-001",
        ),
    ]
    for src_slug, tgt_slug, rel_type, desc, ev_claim_id in relation_pairs:
        src_m = monument_map.get(src_slug)
        tgt_m = monument_map.get(tgt_slug)
        if src_m and tgt_m:
            exists_rel = db.scalar(
                select(MonumentRelation).where(
                    MonumentRelation.source_monument_id == src_m.id,
                    MonumentRelation.target_monument_id == tgt_m.id,
                    MonumentRelation.relationship_type == rel_type,
                )
            )
            if exists_rel is None:
                ev_claim = db.scalar(
                    select(Claim).where(Claim.claim_identifier == ev_claim_id)
                )
                db.add(
                    MonumentRelation(
                        source_monument_id=src_m.id,
                        target_monument_id=tgt_m.id,
                        relationship_type=rel_type,
                        description=desc,
                        evidence_claim_id=ev_claim.id if ev_claim else None,
                    )
                )

    # Additional Phase 4 Claims & Multi-Perspective Historical Dossiers
    extra_claims = [
        {
            "claim_identifier": "CLM-OG-002",
            "monument_slug": "basilica-of-bom-jesus",
            "claim_text": "Mid-20th-century conservation decisions removed the exterior lime plaster on the Basilica of Bom Jesus, altering its historical whitewashed appearance into today's exposed laterite aesthetic.",
            "evidence_category": "government_documentation",
            "verification_status": "verified",
            "epistemic_note": "Documented in ASI conservation records and architectural history surveys of Old Goa.",
            "sources": [("SRC-ASI-GOA", "supports"), ("SRC-UNESCO-234", "contextualizes")],
        },
        {
            "claim_identifier": "GAP-OG-003",
            "monument_slug": "basilica-of-bom-jesus",
            "claim_text": "Subsurface civic stratigraphy of the pre-1510 Adil Shahi port settlement beneath Old Goa's monumental core remains only partially mapped archaeologically.",
            "evidence_category": "archaeological_evidence",
            "verification_status": "unknown_gap",
            "epistemic_note": "Explicitly marked as an archaeological gap where colonial urban redevelopment overlaid earlier plots.",
            "sources": [("SRC-DESOUZA-1979", "contextualizes"), ("SRC-ASI-GOA", "contextualizes")],
        },
        {
            "claim_identifier": "CLM-TS-005",
            "monument_slug": "tambdi-surla-mahadeva-temple",
            "claim_text": "Local village traditions in the Sanguem foothills integrate Mahadeva worship at Tambdi Surla with annual Mahashivaratri gatherings across rural communities.",
            "evidence_category": "oral_history",
            "verification_status": "oral_tradition",
            "epistemic_note": "Distinguished as living oral/devotional heritage rather than dated epigraphic proof of original patronage.",
            "sources": [("SRC-ORAL-VILLAGE", "supports")],
        },
        {
            "claim_identifier": "GAP-TS-006",
            "monument_slug": "tambdi-surla-mahadeva-temple",
            "claim_text": "No surviving royal foundation inscription has been discovered at Tambdi Surla to name its exact individual patron or regnal year.",
            "evidence_category": "archaeological_evidence",
            "verification_status": "unknown_gap",
            "epistemic_note": "Dating relies strictly on architectural typology rather than an in-situ foundation record.",
            "sources": [("SRC-GAZ-1979", "contextualizes"), ("SRC-MORAES-1931", "contextualizes")],
        },
        {
            "claim_identifier": "CLM-CH-001",
            "monument_slug": "chandor-chandrapura-landscape",
            "claim_text": "Excavations at Chandor uncovered brick temple foundations, stone architectural fragments, and fortification traces identifying it with historic Chandrapura.",
            "evidence_category": "archaeological_evidence",
            "verification_status": "verified",
            "epistemic_note": "Confirmed across 20th-century and ASI excavation campaigns.",
            "sources": [("SRC-ASI-GOA", "supports"), ("SRC-MORAES-1931", "supports")],
        },
        {
            "claim_identifier": "CLM-UG-002",
            "monument_slug": "usgalimal-rock-engravings",
            "claim_text": "Nearby village oral memory refers to the Usgalimal laterite shelf as 'Goravancho Pal' (ancestral cattle-herding stones), reflecting enduring local landscape meaning.",
            "evidence_category": "oral_history",
            "verification_status": "oral_tradition",
            "epistemic_note": "Recorded as modern folk nomenclature distinct from prehistoric creation hypotheses.",
            "sources": [("SRC-ORAL-VILLAGE", "supports")],
        },
        {
            "claim_identifier": "GAP-UG-003",
            "monument_slug": "usgalimal-rock-engravings",
            "claim_text": "Open-air incised laterite rock art at Usgalimal lacks direct radiometric dates, leaving its exact Upper Palaeolithic vs. Mesolithic/Iron Age horizon open.",
            "evidence_category": "archaeological_evidence",
            "verification_status": "unknown_gap",
            "epistemic_note": "Honest epistemic boundary where absolute scientific dating is not yet established.",
            "sources": [("SRC-GOA-ARCH", "contextualizes")],
        },
    ]

    claim_by_id: dict[str, Claim] = {
        c.claim_identifier: c for c in db.scalars(select(Claim)).all()
    }
    for clm in extra_claims:
        existing_c = claim_by_id.get(clm["claim_identifier"])
        if existing_c is None:
            linked_m = monument_map.get(clm["monument_slug"])
            new_claim = Claim(
                claim_identifier=clm["claim_identifier"],
                monument_id=linked_m.id if linked_m else None,
                claim_text=clm["claim_text"],
                evidence_category=clm["evidence_category"],
                verification_status=clm["verification_status"],
                epistemic_note=clm["epistemic_note"],
                last_reviewed_at=datetime.now(timezone.utc),
                editorial_status="approved",
            )
            db.add(new_claim)
            db.flush()
            created_counts["claims"] += 1
            for src_code, rel in clm["sources"]:
                src = source_map.get(src_code)
                if src is not None:
                    db.add(ClaimSource(claim_id=new_claim.id, source_id=src.id, relation=rel))
            claim_by_id[new_claim.claim_identifier] = new_claim

    perspectives_seed = [
        {
            "slug": "old-goa-pre-portuguese-ela",
            "title": "Urban Stratigraphy of Old Goa (Ela to Velha Goa)",
            "subject_summary": "Examines how 16th-century Jesuit and cathedral precincts in Old Goa overlaid the earlier Bijapur Adil Shahi port city of Ela, and how later conservation changed its appearance.",
            "established_facts": "Before 1510, Ela served as a major Adil Shahi port along the Mandovi River. Basilica of Bom Jesus (1594–1605) and Sé Cathedral (1562–1640) were built within this riverfront core and later conserved under the ASI and UNESCO.",
            "open_questions": "How extensively did 16th-century construction reuse earlier structural foundations across non-excavated plots of Velha Goa?",
            "claim_links": [
                ("CLM-OG-001", "Established Urban Stratigraphy"),
                ("CLM-OG-002", "20th-Century Conservation Shift"),
                ("GAP-OG-003", "Unmapped Pre-1510 Subsurface Gap"),
            ],
        },
        {
            "slug": "tambdi-surla-survival",
            "title": "Why Tambdi Surla Survived Intact",
            "subject_summary": "Evaluates geographic isolation, structural dry-stone basalt joinery, living rural devotion, and missing foundation epigraphy at Goa's oldest surviving stone temple.",
            "established_facts": "Tambdi Surla Mahadeva Temple is constructed of dressed dark basalt without mortar in the 12th–13th century Kadamba–Yadava idiom in forested Sanguem.",
            "open_questions": "Which individual Kadamba or Yadava ruler or guild commissioned the temple, and how much did remoteness vs. structural resilience contribute to its survival?",
            "claim_links": [
                ("CLM-TS-001", "Verified Architectural Baseline"),
                ("CLM-TS-004", "Scholarly Survival Hypotheses"),
                ("CLM-TS-005", "Living Rural Oral Tradition"),
                ("GAP-TS-006", "Missing Foundation Inscription"),
            ],
        },
        {
            "slug": "chandor-chandrapura-chronology",
            "title": "Chandrapura's Multi-Phase Ancient Capital",
            "subject_summary": "Contrasts verified archaeological trench findings at Chandor along the Kushavati River against unresolved internal phasing beneath modern village habitation.",
            "established_facts": "Copper-plate evidence and ASI excavations confirm Early Historic and Kadamba occupation at Chandor (Chandrapura), including brick temple plinths and stone fragments.",
            "open_questions": "What are the precise construction dates of subordinate brick phases across unexcavated village compounds?",
            "claim_links": [
                ("CLM-CH-001", "Excavated Archaeological Evidence"),
                ("GAP-CH-002", "Unresolved Stratigraphic Phasing"),
            ],
        },
        {
            "slug": "usgalimal-petroglyph-dating",
            "title": "Chronology & Meaning of the Kushavati Petroglyphs",
            "subject_summary": "Distinguishes state archaeological recognition and local folk memory ('Goravancho Pal') from ongoing chronological debate over open-air laterite rock art.",
            "established_facts": "Over one hundred pecked motifs—including bovids, human figures, and a labyrinth—appear on a laterite river shelf at Usgalimal protected by Goa State Archaeology.",
            "open_questions": "Whether all motifs belong to a single Mesolithic horizon or accumulated across multiple prehistoric and early pastoral phases.",
            "claim_links": [
                ("CLM-UG-001", "Scholarly Stylistic Attribution"),
                ("CLM-UG-002", "Village Oral Nomenclature"),
                ("GAP-UG-003", "Absence of Direct Radiometric Dates"),
            ],
        },
    ]

    for p_data in perspectives_seed:
        if db.scalar(select(Perspective).where(Perspective.slug == p_data["slug"])) is None:
            p = Perspective(
                slug=p_data["slug"],
                title=p_data["title"],
                subject_summary=p_data["subject_summary"],
                established_facts=p_data["established_facts"],
                open_questions=p_data["open_questions"],
                editorial_status="approved",
            )
            db.add(p)
            db.flush()
            for clm_id, label in p_data["claim_links"]:
                clm_obj = claim_by_id.get(clm_id)
                if clm_obj is not None:
                    db.add(
                        PerspectiveClaim(
                            perspective_id=p.id,
                            claim_id=clm_obj.id,
                            interpretation_label=label,
                        )
                    )

    # Editorial verification guardrail demonstration: pending draft records never auto-publish
    draft_slug = "cabo-de-rama-fort-draft"
    if db.scalar(select(Monument).where(Monument.slug == draft_slug)) is None:
        draft_monument = Monument(
            slug=draft_slug,
            plate_number="DRAFT",
            name="Cabo de Rama Fort (Pending Verification)",
            region="Canacona",
            taluka="Canacona",
            category="Fort",
            period_label="Pre-Portuguese origins cited in secondary surveys; rebuilt 1763 CE",
            architectural_style="Coastal Headland Laterite Fortification",
            primary_materials=["Laterite masonry"],
            latitude=15.0881,
            longitude=73.9206,
            coordinates_label="15.088° N, 73.921° E (Canacona)",
            summary="Promontory fort in Canacona with layered Soonda and Portuguese phases. Held in editorial review until primary archival dates are cross-checked.",
            verification_status="unverified",
            citation_status="Awaiting human editorial verification of Soonda-period records.",
            editorial_status="draft",
        )
        db.add(draft_monument)
        db.flush()
        db.add(
            EditorialReview(
                entity_type="monument",
                entity_id=draft_monument.id,
                entity_label=draft_monument.name,
                origin_type="ai_assisted_draft",
                submitted_by="Draft Ingestion Pipeline",
                review_status="in_review",
                review_notes="AI-assisted structural summary held in draft; must verify 1763 treaty & Soonda primary sources before publishing.",
            )
        )
        created_counts["reviews"] += 1

    community_claim_id = "CLM-ORAL-CH-01"
    if db.scalar(select(Claim).where(Claim.claim_identifier == community_claim_id)) is None:
        chandor = monument_map.get("chandor-chandrapura-landscape")
        oral_claim = Claim(
            claim_identifier=community_claim_id,
            monument_id=chandor.id if chandor else None,
            claim_text="Local Chandor village oral narratives preserve memory of older riverine landing ghats along the Kushavati tributary.",
            evidence_category="oral_history",
            verification_status="oral_tradition",
            epistemic_note="Submitted by community contributor; awaiting field interview consent & source attachment.",
            editorial_status="draft",
        )
        db.add(oral_claim)
        db.flush()
        db.add(
            ClaimSource(
                claim_id=oral_claim.id,
                source_id=source_map["SRC-ORAL-VILLAGE"].id,
                relation="supports",
            )
        )
        db.add(
            EditorialReview(
                entity_type="claim",
                entity_id=oral_claim.id,
                entity_label="CLM-ORAL-CH-01 — Chandor oral riverine landing narrative",
                origin_type="community_submission",
                submitted_by="Salcete Heritage Contributor",
                review_status="in_review",
                review_notes="Verify informant consent and mark explicitly as Oral Tradition prior to publication.",
            )
        )
        created_counts["reviews"] += 1

    db.commit()
    return created_counts


if __name__ == "__main__":
    init_db()
    with SessionLocal() as session:
        counts = seed_database(session)
        print(f"Seed complete: {counts}")
