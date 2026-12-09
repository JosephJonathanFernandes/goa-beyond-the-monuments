"""Historical Perspectives, Knowledge Gap Registry & Relationship Graph endpoints."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.api.v1.monuments import build_claim_schema
from app.db.models import (
    Claim,
    ClaimSource,
    Monument,
    MonumentRelation,
    Perspective,
    PerspectiveClaim,
)
from app.db.session import get_db
from app.schemas.heritage import (
    KnowledgeGapItem,
    PerspectiveClaimOut,
    PerspectiveDetail,
    RelationshipGraphEdge,
    RelationshipGraphNode,
    RelationshipGraphOut,
)

router = APIRouter(tags=["historical-intelligence"])


def _build_perspective_detail(perspective: Perspective) -> PerspectiveDetail:
    approved_links = [
        link
        for link in perspective.claim_links
        if link.claim is not None and link.claim.editorial_status == "approved"
    ]
    return PerspectiveDetail(
        slug=perspective.slug,
        title=perspective.title,
        subject_summary=perspective.subject_summary,
        established_facts=perspective.established_facts,
        open_questions=perspective.open_questions,
        claims=[
            PerspectiveClaimOut(
                interpretation_label=link.interpretation_label,
                claim=build_claim_schema(link.claim),
            )
            for link in approved_links
        ],
    )


@router.get("/perspectives", response_model=list[PerspectiveDetail])
def list_perspectives(db: Session = Depends(get_db)) -> list[PerspectiveDetail]:
    """Return approved multi-perspective comparison dossiers with claim provenance."""
    stmt = (
        select(Perspective)
        .where(Perspective.editorial_status == "approved")
        .options(
            selectinload(Perspective.claim_links)
            .selectinload(PerspectiveClaim.claim)
            .selectinload(Claim.source_links)
            .selectinload(ClaimSource.source)
        )
        .order_by(Perspective.slug)
    )
    return [_build_perspective_detail(p) for p in db.scalars(stmt).all()]


@router.get("/perspectives/{slug}", response_model=PerspectiveDetail)
def get_perspective(slug: str, db: Session = Depends(get_db)) -> PerspectiveDetail:
    """Return a single approved multi-perspective historical dossier."""
    stmt = (
        select(Perspective)
        .where(Perspective.slug == slug, Perspective.editorial_status == "approved")
        .options(
            selectinload(Perspective.claim_links)
            .selectinload(PerspectiveClaim.claim)
            .selectinload(Claim.source_links)
            .selectinload(ClaimSource.source)
        )
    )
    perspective = db.scalar(stmt)
    if perspective is None:
        raise HTTPException(
            status_code=404, detail=f"Approved perspective '{slug}' not found."
        )
    return _build_perspective_detail(perspective)


@router.get("/knowledge-gaps", response_model=list[KnowledgeGapItem])
def list_knowledge_gaps(db: Session = Depends(get_db)) -> list[KnowledgeGapItem]:
    """Aggregate explicitly documented historical & archaeological knowledge gaps."""
    items: list[KnowledgeGapItem] = []

    gap_claims = db.scalars(
        select(Claim)
        .where(
            Claim.editorial_status == "approved",
            Claim.verification_status == "unknown_gap",
        )
        .options(selectinload(Claim.monument))
        .order_by(Claim.claim_identifier)
    ).all()
    for claim in gap_claims:
        items.append(
            KnowledgeGapItem(
                id=claim.claim_identifier,
                source_type="claim",
                title=f"Evidence Gap • {claim.claim_identifier}",
                description=claim.claim_text,
                monument_slug=claim.monument.slug if claim.monument else None,
                epistemic_note=claim.epistemic_note,
            )
        )

    monuments = db.scalars(
        select(Monument)
        .where(
            Monument.editorial_status == "approved",
            Monument.known_research_gaps.is_not(None),
        )
        .order_by(Monument.plate_number)
    ).all()
    for m in monuments:
        if m.known_research_gaps:
            items.append(
                KnowledgeGapItem(
                    id=f"MON-GAP-{m.slug}",
                    source_type="monument",
                    title=f"{m.name} — Open Research Gap",
                    description=m.known_research_gaps,
                    monument_slug=m.slug,
                    epistemic_note="Published explicitly rather than extrapolating unverified details.",
                )
            )

    return items


@router.get("/relations", response_model=RelationshipGraphOut)
def get_relationship_graph(db: Session = Depends(get_db)) -> RelationshipGraphOut:
    """Return approved monument nodes and evidence-backed historical connection edges."""
    monuments = db.scalars(
        select(Monument)
        .where(Monument.editorial_status == "approved")
        .order_by(Monument.plate_number)
    ).all()
    by_id = {m.id: m for m in monuments}

    nodes = [
        RelationshipGraphNode(
            slug=m.slug,
            name=m.name,
            category=m.category,
            taluka=m.taluka,
            period_label=m.period_label,
        )
        for m in monuments
    ]

    rel_rows = db.scalars(select(MonumentRelation)).all()
    edges: list[RelationshipGraphEdge] = []
    for rel in rel_rows:
        src = by_id.get(rel.source_monument_id)
        tgt = by_id.get(rel.target_monument_id)
        if not src or not tgt:
            continue
        claim_identifier: str | None = None
        if rel.evidence_claim_id:
            claim = db.get(Claim, rel.evidence_claim_id)
            if claim and claim.editorial_status == "approved":
                claim_identifier = claim.claim_identifier
        edges.append(
            RelationshipGraphEdge(
                source_slug=src.slug,
                target_slug=tgt.slug,
                relationship_type=rel.relationship_type,
                description=rel.description,
                evidence_claim_identifier=claim_identifier,
            )
        )

    return RelationshipGraphOut(nodes=nodes, edges=edges)
