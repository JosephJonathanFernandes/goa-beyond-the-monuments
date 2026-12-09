"""Editorial CMS & Verification Workflow endpoints.

Guarantees that all new monuments, claims, community submissions, and AI drafts
enter strictly as `draft` / `in_review` and never auto-publish without human sign-off.
"""

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models import Claim, ClaimSource, EditorialReview, Monument, Source
from app.db.session import get_db
from app.schemas.heritage import (
    ClaimDraftCreate,
    EditorialDecisionRequest,
    EditorialReviewOut,
    EditorialStatus,
    MonumentDraftCreate,
    MonumentSummary,
    SourceCreate,
    SourceOut,
)

router = APIRouter(prefix="/admin", tags=["editorial-cms"])


@router.post("/monuments", response_model=EditorialReviewOut, status_code=status.HTTP_201_CREATED)
def create_monument_draft(
    payload: MonumentDraftCreate,
    db: Session = Depends(get_db),
) -> EditorialReviewOut:
    """Create a monument strictly in `draft` state and enqueue an EditorialReview."""
    if db.scalar(select(Monument).where(Monument.slug == payload.slug)) is not None:
        raise HTTPException(status_code=409, detail=f"Monument slug '{payload.slug}' already exists.")

    monument = Monument(
        slug=payload.slug,
        plate_number="DRAFT",
        name=payload.name,
        region=payload.region,
        taluka=payload.taluka,
        category=payload.category,
        period_label=payload.period_label,
        architectural_style=payload.architectural_style,
        primary_materials=payload.primary_materials,
        coordinates_label=payload.coordinates_label,
        summary=payload.summary,
        historical_background=payload.historical_background,
        conservation_status=payload.conservation_status,
        known_research_gaps=payload.known_research_gaps,
        verification_status="unverified",
        citation_status="Submitted draft — awaiting human editorial source verification.",
        editorial_status="draft",
    )
    db.add(monument)
    db.flush()

    review = EditorialReview(
        entity_type="monument",
        entity_id=monument.id,
        entity_label=monument.name,
        origin_type=payload.origin_type,
        submitted_by=payload.submitted_by,
        review_status="in_review",
        review_notes=payload.review_notes,
    )
    db.add(review)
    db.commit()
    db.refresh(review)
    return EditorialReviewOut.model_validate(review)


@router.post("/sources", response_model=SourceOut, status_code=status.HTTP_201_CREATED)
def register_source(payload: SourceCreate, db: Session = Depends(get_db)) -> SourceOut:
    """Register a verified institutional, archival, or scholarly source record."""
    if db.scalar(select(Source).where(Source.source_code == payload.source_code)) is not None:
        raise HTTPException(
            status_code=409, detail=f"Source code '{payload.source_code}' already exists."
        )
    source = Source(**payload.model_dump())
    db.add(source)
    db.commit()
    db.refresh(source)
    return SourceOut.model_validate(source)


@router.post("/claims", response_model=EditorialReviewOut, status_code=status.HTTP_201_CREATED)
def create_claim_draft(
    payload: ClaimDraftCreate,
    db: Session = Depends(get_db),
) -> EditorialReviewOut:
    """Create a historical claim in `draft` state with optional source links and enqueue review."""
    if db.scalar(select(Claim).where(Claim.claim_identifier == payload.claim_identifier)) is not None:
        raise HTTPException(
            status_code=409, detail=f"Claim '{payload.claim_identifier}' already exists."
        )

    monument_id: str | None = None
    if payload.monument_slug:
        monument = db.scalar(select(Monument).where(Monument.slug == payload.monument_slug))
        if monument is None:
            raise HTTPException(
                status_code=404, detail=f"Monument '{payload.monument_slug}' not found."
            )
        monument_id = monument.id

    claim = Claim(
        claim_identifier=payload.claim_identifier,
        monument_id=monument_id,
        claim_text=payload.claim_text,
        evidence_category=payload.evidence_category.value,
        verification_status=payload.verification_status.value,
        epistemic_note=payload.epistemic_note,
        editorial_status="draft",
    )
    db.add(claim)
    db.flush()

    for code in payload.source_codes:
        src = db.scalar(select(Source).where(Source.source_code == code))
        if src is None:
            raise HTTPException(status_code=404, detail=f"Source '{code}' not found.")
        db.add(ClaimSource(claim_id=claim.id, source_id=src.id, relation="supports"))

    review = EditorialReview(
        entity_type="claim",
        entity_id=claim.id,
        entity_label=f"{claim.claim_identifier} — {claim.claim_text[:72]}",
        origin_type=payload.origin_type,
        submitted_by=payload.submitted_by,
        review_status="in_review",
    )
    db.add(review)
    db.commit()
    db.refresh(review)
    return EditorialReviewOut.model_validate(review)


@router.get("/reviews", response_model=list[EditorialReviewOut])
def list_editorial_reviews(
    review_status: str | None = None,
    db: Session = Depends(get_db),
) -> list[EditorialReviewOut]:
    """List editorial review queue entries ordered newest first."""
    stmt = select(EditorialReview).order_by(EditorialReview.submitted_at.desc())
    if review_status:
        stmt = stmt.where(EditorialReview.review_status == review_status)
    return [EditorialReviewOut.model_validate(r) for r in db.scalars(stmt).all()]


@router.get("/drafts/monuments", response_model=list[MonumentSummary])
def list_draft_monuments(db: Session = Depends(get_db)) -> list[MonumentSummary]:
    """Inspect unpublished monument drafts."""
    rows = db.scalars(
        select(Monument).where(Monument.editorial_status != "approved").order_by(Monument.created_at.desc())
    ).all()
    return [MonumentSummary.model_validate(m) for m in rows]


@router.patch("/reviews/{review_id}", response_model=EditorialReviewOut)
def decide_editorial_review(
    review_id: str,
    payload: EditorialDecisionRequest,
    db: Session = Depends(get_db),
) -> EditorialReviewOut:
    """Approve, request changes on, or reject a queued draft.

    Only an explicit `approved` decision publishes the linked monument or claim.
    """
    review = db.get(EditorialReview, review_id)
    if review is None:
        raise HTTPException(status_code=404, detail=f"Editorial review '{review_id}' not found.")

    if payload.decision not in {
        EditorialStatus.APPROVED,
        EditorialStatus.CHANGES_REQUESTED,
        EditorialStatus.REJECTED,
    }:
        raise HTTPException(
            status_code=422,
            detail="Decision must be 'approved', 'changes_requested', or 'rejected'.",
        )

    now = datetime.now(timezone.utc)
    review.review_status = payload.decision.value
    review.reviewer_name = payload.reviewer_name
    review.review_notes = payload.review_notes
    review.reviewed_at = now

    target_status = "approved" if payload.decision == EditorialStatus.APPROVED else payload.decision.value
    if review.entity_type == "monument":
        monument = db.get(Monument, review.entity_id)
        if monument:
            monument.editorial_status = target_status
            if payload.decision == EditorialStatus.APPROVED:
                monument.verification_status = "verified"
                monument.citation_status = f"Approved by editorial reviewer {payload.reviewer_name}."
    elif review.entity_type == "claim":
        claim = db.get(Claim, review.entity_id)
        if claim:
            claim.editorial_status = target_status
            claim.last_reviewed_at = now

    db.commit()
    db.refresh(review)
    return EditorialReviewOut.model_validate(review)
