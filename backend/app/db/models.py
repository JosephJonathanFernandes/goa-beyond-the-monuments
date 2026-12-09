"""Portable SQLAlchemy 2.0 ORM models aligned with backend/db/schema.sql."""

from datetime import datetime, timezone
import uuid

from sqlalchemy import (
    Boolean,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.session import Base


def _uuid() -> str:
    return str(uuid.uuid4())


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class Monument(Base):
    __tablename__ = "monuments"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    slug: Mapped[str] = mapped_column(String(160), unique=True, nullable=False, index=True)
    plate_number: Mapped[str] = mapped_column(String(32), nullable=False, default="PLATE")
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    alternate_names: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    region: Mapped[str] = mapped_column(String(120), nullable=False, index=True)
    taluka: Mapped[str | None] = mapped_column(String(120), nullable=True, index=True)
    category: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    period_label: Mapped[str] = mapped_column(String(160), nullable=False)
    architectural_style: Mapped[str | None] = mapped_column(String(160), nullable=True)
    primary_materials: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    latitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    longitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    coordinates_label: Mapped[str | None] = mapped_column(String(160), nullable=True)
    summary: Mapped[str] = mapped_column(Text, nullable=False)
    historical_background: Mapped[str | None] = mapped_column(Text, nullable=True)
    cultural_significance: Mapped[str | None] = mapped_column(Text, nullable=True)
    conservation_status: Mapped[str | None] = mapped_column(Text, nullable=True)
    known_research_gaps: Mapped[str | None] = mapped_column(Text, nullable=True)
    verification_status: Mapped[str] = mapped_column(String(64), nullable=False, default="unverified")
    citation_status: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
        default="Pending archival citation verification.",
    )
    editorial_status: Mapped[str] = mapped_column(String(32), nullable=False, default="draft", index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=_utcnow, onupdate=_utcnow
    )

    events: Mapped[list["HistoricalEvent"]] = relationship(
        back_populates="monument", cascade="all, delete-orphan"
    )
    claims: Mapped[list["Claim"]] = relationship(back_populates="monument")
    architectural_elements: Mapped[list["ArchitecturalElement"]] = relationship(
        back_populates="monument", cascade="all, delete-orphan"
    )
    media_assets: Mapped[list["MediaAsset"]] = relationship(back_populates="monument")


class HistoricalEvent(Base):
    __tablename__ = "historical_events"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    monument_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("monuments.id", ondelete="CASCADE"), nullable=True, index=True
    )
    era_slug: Mapped[str] = mapped_column(String(120), nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    year_start: Mapped[int | None] = mapped_column(Integer, nullable=True)
    year_end: Mapped[int | None] = mapped_column(Integer, nullable=True)
    precision: Mapped[str] = mapped_column(String(32), nullable=False, default="circa")
    description: Mapped[str] = mapped_column(Text, nullable=False)
    editorial_status: Mapped[str] = mapped_column(String(32), nullable=False, default="approved")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)

    monument: Mapped[Monument | None] = relationship(back_populates="events")


class Source(Base):
    __tablename__ = "sources"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    source_code: Mapped[str] = mapped_column(String(64), unique=True, nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(500), nullable=False)
    author_or_institution: Mapped[str] = mapped_column(String(255), nullable=False)
    publication_date: Mapped[str | None] = mapped_column(String(80), nullable=True)
    source_category: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    url_or_archive_ref: Mapped[str | None] = mapped_column(Text, nullable=True)
    archive_collection: Mapped[str | None] = mapped_column(String(255), nullable=True)
    license_or_rights: Mapped[str | None] = mapped_column(String(255), nullable=True)
    colonial_context_note: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)

    claim_links: Mapped[list["ClaimSource"]] = relationship(
        back_populates="source", cascade="all, delete-orphan"
    )


class Claim(Base):
    __tablename__ = "claims"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    claim_identifier: Mapped[str] = mapped_column(String(64), unique=True, nullable=False, index=True)
    monument_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("monuments.id", ondelete="SET NULL"), nullable=True, index=True
    )
    claim_text: Mapped[str] = mapped_column(Text, nullable=False)
    evidence_category: Mapped[str] = mapped_column(String(64), nullable=False)
    verification_status: Mapped[str] = mapped_column(String(64), nullable=False, default="unverified")
    epistemic_note: Mapped[str | None] = mapped_column(Text, nullable=True)
    last_reviewed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    editorial_status: Mapped[str] = mapped_column(String(32), nullable=False, default="draft", index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=_utcnow, onupdate=_utcnow
    )

    monument: Mapped[Monument | None] = relationship(back_populates="claims")
    source_links: Mapped[list["ClaimSource"]] = relationship(
        back_populates="claim", cascade="all, delete-orphan"
    )


class ClaimSource(Base):
    __tablename__ = "claim_sources"

    claim_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("claims.id", ondelete="CASCADE"), primary_key=True
    )
    source_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("sources.id", ondelete="CASCADE"), primary_key=True
    )
    relation: Mapped[str] = mapped_column(String(32), primary_key=True, default="supports")
    page_reference: Mapped[str | None] = mapped_column(String(80), nullable=True)
    excerpt_note: Mapped[str | None] = mapped_column(Text, nullable=True)

    claim: Mapped[Claim] = relationship(back_populates="source_links")
    source: Mapped[Source] = relationship(back_populates="claim_links")


class Perspective(Base):
    __tablename__ = "perspectives"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    slug: Mapped[str] = mapped_column(String(160), unique=True, nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    subject_summary: Mapped[str] = mapped_column(Text, nullable=False)
    established_facts: Mapped[str] = mapped_column(Text, nullable=False)
    open_questions: Mapped[str | None] = mapped_column(Text, nullable=True)
    editorial_status: Mapped[str] = mapped_column(String(32), nullable=False, default="draft")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)

    claim_links: Mapped[list["PerspectiveClaim"]] = relationship(
        back_populates="perspective", cascade="all, delete-orphan"
    )


class PerspectiveClaim(Base):
    __tablename__ = "perspective_claims"

    perspective_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("perspectives.id", ondelete="CASCADE"), primary_key=True
    )
    claim_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("claims.id", ondelete="CASCADE"), primary_key=True
    )
    interpretation_label: Mapped[str] = mapped_column(String(160), nullable=False)

    perspective: Mapped[Perspective] = relationship(back_populates="claim_links")
    claim: Mapped[Claim] = relationship()


class ArchitecturalElement(Base):
    __tablename__ = "architectural_elements"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    monument_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("monuments.id", ondelete="CASCADE"), nullable=False, index=True
    )
    element_name: Mapped[str] = mapped_column(String(200), nullable=False)
    style: Mapped[str | None] = mapped_column(String(160), nullable=True)
    materials: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    structural_role: Mapped[str | None] = mapped_column(Text, nullable=True)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    annotation_x: Mapped[float | None] = mapped_column(Float, nullable=True)
    annotation_y: Mapped[float | None] = mapped_column(Float, nullable=True)
    editorial_status: Mapped[str] = mapped_column(String(32), nullable=False, default="approved")

    monument: Mapped[Monument] = relationship(back_populates="architectural_elements")


class MediaAsset(Base):
    __tablename__ = "media_assets"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    monument_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("monuments.id", ondelete="SET NULL"), nullable=True
    )
    asset_type: Mapped[str] = mapped_column(String(64), nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    caption: Mapped[str] = mapped_column(Text, nullable=False)
    alt_text: Mapped[str] = mapped_column(Text, nullable=False)
    capture_year: Mapped[str | None] = mapped_column(String(40), nullable=True)
    attribution: Mapped[str] = mapped_column(String(255), nullable=False)
    license: Mapped[str] = mapped_column(String(160), nullable=False)
    archive_reference: Mapped[str | None] = mapped_column(Text, nullable=True)
    storage_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    is_verified_authentic: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    editorial_status: Mapped[str] = mapped_column(String(32), nullable=False, default="draft")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)

    monument: Mapped[Monument | None] = relationship(back_populates="media_assets")


class MonumentRelation(Base):
    __tablename__ = "monument_relations"

    source_monument_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("monuments.id", ondelete="CASCADE"), primary_key=True
    )
    target_monument_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("monuments.id", ondelete="CASCADE"), primary_key=True
    )
    relationship_type: Mapped[str] = mapped_column(String(120), primary_key=True)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    evidence_claim_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("claims.id", ondelete="SET NULL"), nullable=True
    )


class EditorialReview(Base):
    __tablename__ = "editorial_reviews"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    entity_type: Mapped[str] = mapped_column(String(80), nullable=False, index=True)
    entity_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    entity_label: Mapped[str] = mapped_column(String(255), nullable=False)
    origin_type: Mapped[str] = mapped_column(String(64), nullable=False, default="curated_research")
    submitted_by: Mapped[str] = mapped_column(String(160), nullable=False)
    reviewer_name: Mapped[str | None] = mapped_column(String(160), nullable=True)
    review_status: Mapped[str] = mapped_column(
        String(32), nullable=False, default="in_review", index=True
    )
    review_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    submitted_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)
    reviewed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
