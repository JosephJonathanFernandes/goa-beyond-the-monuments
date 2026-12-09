"""Monument query endpoints backed by SQLAlchemy ORM."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import or_, select
from sqlalchemy.orm import Session, selectinload

from app.db.models import (
    ArchitecturalElement,
    Claim,
    ClaimSource,
    HistoricalEvent,
    Monument,
    MonumentRelation,
)
from app.db.session import get_db
from app.schemas.heritage import (
    ArchitecturalElementOut,
    HistoricalClaim,
    HistoricalEventOut,
    MonumentDetail,
    MonumentRelationOut,
    MonumentSummary,
    SourceReference,
)

router = APIRouter(prefix="/monuments", tags=["monuments"])


def build_claim_schema(claim: Claim) -> HistoricalClaim:
    sources = [
        SourceReference(
            source_code=link.source.source_code,
            title=link.source.title,
            author_or_institution=link.source.author_or_institution,
            publication_date=link.source.publication_date,
            source_category=link.source.source_category,
            url_or_archive_ref=link.source.url_or_archive_ref,
            page_reference=link.page_reference,
            relation=link.relation,
        )
        for link in claim.source_links
    ]
    return HistoricalClaim(
        claim_identifier=claim.claim_identifier,
        claim_text=claim.claim_text,
        evidence_category=claim.evidence_category,
        verification_status=claim.verification_status,
        epistemic_note=claim.epistemic_note,
        editorial_status=claim.editorial_status,
        sources=sources,
        last_reviewed_at=claim.last_reviewed_at,
    )


@router.get("", response_model=list[MonumentSummary])
def list_monuments(
    category: str | None = None,
    taluka: str | None = None,
    period: str | None = None,
    style: str | None = None,
    bbox: str | None = None,
    q: str | None = None,
    include_drafts: bool = False,
    db: Session = Depends(get_db),
) -> list[MonumentSummary]:
    """List monuments with optional multi-facet & spatial bbox filtering."""
    stmt = select(Monument).order_by(Monument.plate_number, Monument.name)
    if not include_drafts:
        stmt = stmt.where(Monument.editorial_status == "approved")
    if category and category.lower() != "all":
        stmt = stmt.where(Monument.category.ilike(category))
    if taluka and taluka.lower() != "all":
        stmt = stmt.where(Monument.taluka.ilike(f"%{taluka}%"))
    if period and period.lower() != "all":
        stmt = stmt.where(Monument.period_label.ilike(f"%{period}%"))
    if style and style.lower() != "all":
        stmt = stmt.where(Monument.architectural_style.ilike(f"%{style}%"))
    if bbox:
        try:
            parts = [float(x.strip()) for x in bbox.split(",")]
            if len(parts) != 4:
                raise ValueError("bbox must contain 4 numbers")
            min_lon, min_lat, max_lon, max_lat = parts
            if min_lon > max_lon or min_lat > max_lat:
                raise ValueError("min coordinate exceeds max coordinate")
        except ValueError as exc:
            raise HTTPException(
                status_code=422,
                detail="Invalid bbox parameter. Expected 'min_lon,min_lat,max_lon,max_lat'.",
            ) from exc
        stmt = stmt.where(
            Monument.longitude.is_not(None),
            Monument.latitude.is_not(None),
            Monument.longitude >= min_lon,
            Monument.longitude <= max_lon,
            Monument.latitude >= min_lat,
            Monument.latitude <= max_lat,
        )
    if q:
        pattern = f"%{q.strip()}%"
        stmt = stmt.where(
            or_(
                Monument.name.ilike(pattern),
                Monument.region.ilike(pattern),
                Monument.period_label.ilike(pattern),
                Monument.summary.ilike(pattern),
            )
        )
    monuments = db.scalars(stmt).all()
    return [MonumentSummary.model_validate(m) for m in monuments]


@router.get("/{slug}", response_model=MonumentDetail)
def get_monument(slug: str, db: Session = Depends(get_db)) -> MonumentDetail:
    """Retrieve full monument dossier with timeline events, claims, sources, and connections."""
    stmt = (
        select(Monument)
        .where(Monument.slug == slug, Monument.editorial_status == "approved")
        .options(
            selectinload(Monument.events),
            selectinload(Monument.architectural_elements),
            selectinload(Monument.claims)
            .selectinload(Claim.source_links)
            .selectinload(ClaimSource.source),
        )
    )
    monument = db.scalar(stmt)
    if monument is None:
        raise HTTPException(status_code=404, detail=f"Approved monument '{slug}' not found.")

    rel_rows = db.scalars(
        select(MonumentRelation).where(
            or_(
                MonumentRelation.source_monument_id == monument.id,
                MonumentRelation.target_monument_id == monument.id,
            )
        )
    ).all()
    related_monuments: list[MonumentRelationOut] = []
    for rel in rel_rows:
        other_id = (
            rel.target_monument_id
            if rel.source_monument_id == monument.id
            else rel.source_monument_id
        )
        other = db.get(Monument, other_id)
        if other and other.editorial_status == "approved":
            related_monuments.append(
                MonumentRelationOut(
                    related_slug=other.slug,
                    related_name=other.name,
                    relationship_type=rel.relationship_type,
                    description=rel.description,
                )
            )

    approved_claims = [c for c in monument.claims if c.editorial_status == "approved"]
    return MonumentDetail(
        **MonumentSummary.model_validate(monument).model_dump(),
        alternate_names=monument.alternate_names,
        historical_background=monument.historical_background,
        cultural_significance=monument.cultural_significance,
        known_research_gaps=monument.known_research_gaps,
        events=[HistoricalEventOut.model_validate(e) for e in monument.events],
        architectural_elements=[
            ArchitecturalElementOut.model_validate(el) for el in monument.architectural_elements
        ],
        claims=[build_claim_schema(c) for c in approved_claims],
        related_monuments=related_monuments,
    )


@router.get("/{slug}/timeline", response_model=list[HistoricalEventOut])
def get_monument_timeline(slug: str, db: Session = Depends(get_db)) -> list[HistoricalEventOut]:
    """Retrieve chronological events for a monument."""
    monument = db.scalar(
        select(Monument).where(Monument.slug == slug, Monument.editorial_status == "approved")
    )
    if monument is None:
        raise HTTPException(status_code=404, detail=f"Approved monument '{slug}' not found.")
    events = db.scalars(
        select(HistoricalEvent)
        .where(HistoricalEvent.monument_id == monument.id)
        .order_by(HistoricalEvent.year_start)
    ).all()
    return [HistoricalEventOut.model_validate(e) for e in events]


@router.get("/{slug}/architecture", response_model=list[ArchitecturalElementOut])
def get_monument_architecture(
    slug: str, db: Session = Depends(get_db)
) -> list[ArchitecturalElementOut]:
    """Retrieve annotated architectural elements for an approved monument."""
    monument = db.scalar(
        select(Monument).where(Monument.slug == slug, Monument.editorial_status == "approved")
    )
    if monument is None:
        raise HTTPException(status_code=404, detail=f"Approved monument '{slug}' not found.")
    elements = db.scalars(
        select(ArchitecturalElement).where(ArchitecturalElement.monument_id == monument.id)
    ).all()
    return [ArchitecturalElementOut.model_validate(el) for el in elements]
