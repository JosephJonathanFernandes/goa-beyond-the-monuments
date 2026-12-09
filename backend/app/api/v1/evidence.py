"""Evidence, Source bibliography, and Claim provenance endpoints."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import or_, select
from sqlalchemy.orm import Session, selectinload

from app.api.v1.monuments import build_claim_schema
from app.db.models import Claim, ClaimSource, HistoricalEvent, Source
from app.db.session import get_db
from app.schemas.heritage import (
    CuratedStoryOut,
    HistoricalClaim,
    HistoricalEventOut,
    SourceOut,
    VerificationStatus,
)

router = APIRouter(tags=["evidence"])


@router.get("/sources", response_model=list[SourceOut])
def list_sources(
    category: str | None = None,
    q: str | None = None,
    db: Session = Depends(get_db),
) -> list[SourceOut]:
    """Search verified institutional, archival, and scholarly bibliography."""
    stmt = select(Source).order_by(Source.source_code)
    if category:
        stmt = stmt.where(Source.source_category == category)
    if q:
        pattern = f"%{q.strip()}%"
        stmt = stmt.where(
            or_(
                Source.title.ilike(pattern),
                Source.author_or_institution.ilike(pattern),
                Source.source_code.ilike(pattern),
            )
        )
    return [SourceOut.model_validate(s) for s in db.scalars(stmt).all()]


@router.get("/claims", response_model=list[HistoricalClaim])
def list_claims(
    include_drafts: bool = False,
    db: Session = Depends(get_db),
) -> list[HistoricalClaim]:
    """List curated historical claims with linked source provenance."""
    stmt = (
        select(Claim)
        .options(selectinload(Claim.source_links).selectinload(ClaimSource.source))
        .order_by(Claim.claim_identifier)
    )
    if not include_drafts:
        stmt = stmt.where(Claim.editorial_status == "approved")
    return [build_claim_schema(c) for c in db.scalars(stmt).all()]


@router.get("/claims/{claim_identifier}", response_model=HistoricalClaim)
def get_claim(claim_identifier: str, db: Session = Depends(get_db)) -> HistoricalClaim:
    """Retrieve a single approved claim and its supporting/conflicting sources."""
    claim = db.scalar(
        select(Claim)
        .where(
            Claim.claim_identifier == claim_identifier,
            Claim.editorial_status == "approved",
        )
        .options(selectinload(Claim.source_links).selectinload(ClaimSource.source))
    )
    if claim is None:
        raise HTTPException(
            status_code=404, detail=f"Approved claim '{claim_identifier}' not found."
        )
    return build_claim_schema(claim)


@router.get("/timelines", response_model=list[HistoricalEventOut])
def list_timeline_events(
    era_slug: str | None = None,
    db: Session = Depends(get_db),
) -> list[HistoricalEventOut]:
    """List approved chronological events across Goa."""
    stmt = select(HistoricalEvent).where(HistoricalEvent.editorial_status == "approved")
    if era_slug:
        stmt = stmt.where(HistoricalEvent.era_slug == era_slug)
    stmt = stmt.order_by(HistoricalEvent.year_start)
    return [HistoricalEventOut.model_validate(e) for e in db.scalars(stmt).all()]


CURATED_STORIES_DATA: list[CuratedStoryOut] = [
    CuratedStoryOut(
        slug="khazan-tidal-engineering",
        eyebrow="HYDROLOGICAL HERITAGE",
        title="Khazan Lands: Goa's Collective Tidal Engineering",
        region_focus="Tiswadi, Salcete & Bardez Estuaries",
        duration_label="2 min audio essay",
        verification_status=VerificationStatus.VERIFIED,
        summary=(
            "Long before stone forts lined Goa's coast, village comunidades engineered earthen "
            "bunds and wooden sluice gates to reclaim fertile saline plains from tidal estuaries."
        ),
        transcript=[
            "Along the Mandovi and Zuari estuaries, Goa's oldest large-scale engineering is not built of carved stone, but of mud embankments, mangrove fringes, and wooden sluice gates.",
            "Known as khazan lands, these low-lying agricultural plains were protected by outer bunds (poim) and regulated by counterweighted sluice doors called manos that opened and closed with the tide.",
            "Maintained cooperatively through village gaunkari—later documented in colonial archives as comunidades—khazans balanced monsoon freshwater drainage, rice cultivation, and seasonal fish farming.",
        ],
        related_monument_slugs=["chandor-chandrapura-landscape", "basilica-of-bom-jesus"],
        source_codes=["SRC-DESOUZA-1979", "SRC-GAZ-1979"],
    ),
    CuratedStoryOut(
        slug="ela-to-velha-goa",
        eyebrow="URBAN STRATIGRAPHY",
        title="From Ela to Velha Goa: Layers Beneath the Basilica",
        region_focus="Old Goa (Tiswadi)",
        duration_label="2 min audio essay",
        verification_status=VerificationStatus.VERIFIED,
        summary=(
            "Old Goa's iconic red laterite monuments preserve neither their original white plaster "
            "nor the pre-1510 Adil Shahi riverfront streetscapes that stood there first."
        ),
        transcript=[
            "Visitors arriving in Old Goa today encounter red laterite masonry framed by green lawns, yet historical records describe a dense multi-layered port city.",
            "Before 1510, Ela served as a major Bijapur Adil Shahi harbour along the Mandovi River. Later Portuguese ecclesiastical complexes, including the Basilica of Bom Jesus (1594–1605) and Sé Cathedral (1562–1640), rose over that earlier urban core.",
            "Even the Basilica's famous exposed red stone is modern: mid-20th-century conservation stripped its protective lime plaster, permanently changing how the monument appears.",
        ],
        related_monument_slugs=["basilica-of-bom-jesus", "se-cathedral-old-goa"],
        source_codes=["SRC-DESOUZA-1979", "SRC-UNESCO-234", "SRC-ASI-GOA"],
    ),
    CuratedStoryOut(
        slug="tambdi-surla-stone-without-mortar",
        eyebrow="SAHYADRI ARCHITECTURE",
        title="Stone Without Mortar: Inside Tambdi Surla",
        region_focus="Sanguem (Western Ghats Foothills)",
        duration_label="2 min audio essay",
        verification_status=VerificationStatus.SCHOLARLY_INTERPRETATION,
        summary=(
            "Carved from dark basalt in the 12th–13th century Kadamba–Yadava idiom, Tambdi Surla "
            "survived centuries of monsoon humidity and coastal conflict without mortar."
        ),
        transcript=[
            "Deep inside the Bhagwan Mahaveer Sanctuary in Sanguem stands Goa's oldest surviving intact stone temple, built from finely dressed dark basalt without lime mortar.",
            "Its stepped pyramidal shikhara and interlocking courses shed heavy Western Ghats monsoon rain while resting directly on load-bearing sanctum walls.",
            "Because no foundation inscription survives, historians evaluate both its secluded forest setting and dry-stone resilience when explaining why it endured intact while coastal temples fell.",
        ],
        related_monument_slugs=["tambdi-surla-mahadeva-temple", "usgalimal-rock-engravings"],
        source_codes=["SRC-ASI-GOA", "SRC-GAZ-1979", "SRC-MORAES-1931"],
    ),
    CuratedStoryOut(
        slug="karepan-and-balcao",
        eyebrow="DOMESTIC CRAFT",
        title="Karepan & Balcão: Designing for the Southwest Monsoon",
        region_focus="Chandor, Loutolim, Fontainhas & Assagao",
        duration_label="2 min audio essay",
        verification_status=VerificationStatus.VERIFIED,
        summary=(
            "Vernacular and Indo-Portuguese Goan homes adapted local laterite, coastal oyster shells, "
            "and shaded masonry porches to tropical rain and neighborhood social life."
        ),
        transcript=[
            "Goa's domestic architecture reveals as much cultural history as its forts and cathedrals, combining steep terracotta-tiled eaves with thick breathable laterite walls.",
            "Where glass was scarce or glaring in tropical sun, artisans mounted thin translucent windowpane oyster shells—locally called karepan—into timber shutters to diffuse daylight.",
            "Out front, the shaded balcão porch bridged private family courtyards (rajangan) and village lanes, turning monsoon shelter into a space for daily conversation.",
        ],
        related_monument_slugs=["chandor-chandrapura-landscape"],
        source_codes=["SRC-GAZ-1979", "SRC-ORAL-VILLAGE"],
    ),
]


@router.get("/stories", response_model=list[CuratedStoryOut])
def list_stories() -> list[CuratedStoryOut]:
    """Return curated evidence-grounded heritage narratives with audio transcripts."""
    return CURATED_STORIES_DATA
