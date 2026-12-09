"""Pydantic v2 domain schemas enforcing evidence & editorial integrity."""

from datetime import datetime
from enum import Enum
from pydantic import BaseModel, ConfigDict, Field


class EvidenceCategory(str, Enum):
    PRIMARY_SOURCE = "primary_source"
    ARCHAEOLOGICAL_EVIDENCE = "archaeological_evidence"
    ACADEMIC_PUBLICATION = "academic_publication"
    GOVERNMENT_DOCUMENTATION = "government_documentation"
    MUSEUM_INSTITUTIONAL = "museum_institutional"
    ORAL_HISTORY = "oral_history"
    SECONDARY_SOURCE = "secondary_source"


class VerificationStatus(str, Enum):
    VERIFIED = "verified"
    SCHOLARLY_INTERPRETATION = "scholarly_interpretation"
    ORAL_TRADITION = "oral_tradition"
    DISPUTED = "disputed"
    UNVERIFIED = "unverified"
    UNKNOWN_GAP = "unknown_gap"


class EditorialStatus(str, Enum):
    DRAFT = "draft"
    IN_REVIEW = "in_review"
    APPROVED = "approved"
    CHANGES_REQUESTED = "changes_requested"
    REJECTED = "rejected"
    ARCHIVED = "archived"


class SourceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    source_code: str
    title: str
    author_or_institution: str
    publication_date: str | None = None
    source_category: EvidenceCategory
    url_or_archive_ref: str | None = None
    archive_collection: str | None = None
    license_or_rights: str | None = None
    colonial_context_note: str | None = None


class SourceReference(BaseModel):
    source_code: str
    title: str
    author_or_institution: str
    publication_date: str | None = None
    source_category: EvidenceCategory
    url_or_archive_ref: str | None = None
    page_reference: str | None = None
    relation: str = "supports"


class HistoricalClaim(BaseModel):
    claim_identifier: str
    claim_text: str
    evidence_category: EvidenceCategory
    verification_status: VerificationStatus
    epistemic_note: str | None = None
    editorial_status: EditorialStatus = EditorialStatus.APPROVED
    sources: list[SourceReference] = Field(default_factory=list)
    last_reviewed_at: datetime | None = None


class HistoricalEventOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    era_slug: str
    title: str
    year_start: int | None = None
    year_end: int | None = None
    precision: str
    description: str


class ArchitecturalElementOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    element_name: str
    style: str | None = None
    materials: list[str] = Field(default_factory=list)
    structural_role: str | None = None
    description: str
    annotation_x: float | None = None
    annotation_y: float | None = None


class MonumentRelationOut(BaseModel):
    related_slug: str
    related_name: str
    relationship_type: str
    description: str


class MonumentSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    slug: str
    plate_number: str
    name: str
    region: str
    taluka: str | None = None
    category: str
    period_label: str
    architectural_style: str | None = None
    primary_materials: list[str] = Field(default_factory=list)
    latitude: float | None = None
    longitude: float | None = None
    coordinates_label: str | None = None
    summary: str
    conservation_status: str | None = None
    verification_status: VerificationStatus
    editorial_status: EditorialStatus = EditorialStatus.APPROVED
    citation_status: str


class MonumentDetail(MonumentSummary):
    alternate_names: list[str] = Field(default_factory=list)
    historical_background: str | None = None
    cultural_significance: str | None = None
    known_research_gaps: str | None = None
    events: list[HistoricalEventOut] = Field(default_factory=list)
    architectural_elements: list[ArchitecturalElementOut] = Field(default_factory=list)
    claims: list[HistoricalClaim] = Field(default_factory=list)
    related_monuments: list[MonumentRelationOut] = Field(default_factory=list)


class MonumentDraftCreate(BaseModel):
    slug: str = Field(..., min_length=3, max_length=160, pattern=r"^[a-z0-9-]+$")
    name: str = Field(..., min_length=3, max_length=255)
    region: str = Field(..., min_length=2, max_length=120)
    taluka: str | None = None
    category: str = Field(..., min_length=2, max_length=100)
    period_label: str = Field(..., min_length=2, max_length=160)
    architectural_style: str | None = None
    primary_materials: list[str] = Field(default_factory=list)
    coordinates_label: str | None = None
    summary: str = Field(..., min_length=15)
    historical_background: str | None = None
    conservation_status: str | None = None
    known_research_gaps: str | None = None
    submitted_by: str = Field(default="Editorial Contributor", min_length=2, max_length=160)
    origin_type: str = Field(default="curated_research")
    review_notes: str | None = None


class SourceCreate(BaseModel):
    source_code: str = Field(..., min_length=3, max_length=64)
    title: str = Field(..., min_length=3, max_length=500)
    author_or_institution: str = Field(..., min_length=2, max_length=255)
    publication_date: str | None = None
    source_category: EvidenceCategory
    url_or_archive_ref: str | None = None
    archive_collection: str | None = None
    license_or_rights: str | None = None
    colonial_context_note: str | None = None


class ClaimDraftCreate(BaseModel):
    claim_identifier: str = Field(..., min_length=4, max_length=64)
    monument_slug: str | None = None
    claim_text: str = Field(..., min_length=10)
    evidence_category: EvidenceCategory
    verification_status: VerificationStatus = VerificationStatus.UNVERIFIED
    epistemic_note: str | None = None
    source_codes: list[str] = Field(default_factory=list)
    submitted_by: str = Field(default="Editorial Contributor", min_length=2, max_length=160)
    origin_type: str = Field(default="curated_research")


class EditorialReviewOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    entity_type: str
    entity_id: str
    entity_label: str
    origin_type: str
    submitted_by: str
    reviewer_name: str | None = None
    review_status: EditorialStatus
    review_notes: str | None = None
    submitted_at: datetime
    reviewed_at: datetime | None = None


class EditorialDecisionRequest(BaseModel):
    decision: EditorialStatus
    reviewer_name: str = Field(..., min_length=2, max_length=160)
    review_notes: str | None = None


class GroundedStatement(BaseModel):
    text: str
    epistemic_status: str
    claim_identifier: str | None = None
    monument_slug: str | None = None
    source_codes: list[str] = Field(default_factory=list)


class RetrievedChunkOut(BaseModel):
    chunk_id: str
    chunk_type: str
    title: str
    excerpt: str
    monument_slug: str | None = None
    epistemic_status: str
    score: float


class AssistantQueryRequest(BaseModel):
    question: str = Field(..., min_length=3, max_length=1000)
    monument_slug: str | None = None
    top_k: int = Field(default=6, ge=1, le=15)


class AssistantQueryResponse(BaseModel):
    status: str
    provider: str
    answer: str
    established_facts: list[GroundedStatement] = Field(default_factory=list)
    scholarly_interpretations: list[GroundedStatement] = Field(default_factory=list)
    oral_traditions: list[GroundedStatement] = Field(default_factory=list)
    knowledge_gaps: list[GroundedStatement] = Field(default_factory=list)
    citations: list[SourceReference] = Field(default_factory=list)
    retrieved_chunks: list[RetrievedChunkOut] = Field(default_factory=list)
    uncertainty_note: str


class AssistantStatusOut(BaseModel):
    status: str
    provider: str
    indexed_chunks: int
    approved_monuments: int
    approved_claims: int
    grounding_policy: str


class PerspectiveClaimOut(BaseModel):
    interpretation_label: str
    claim: HistoricalClaim


class PerspectiveDetail(BaseModel):
    slug: str
    title: str
    subject_summary: str
    established_facts: str
    open_questions: str | None = None
    claims: list[PerspectiveClaimOut] = Field(default_factory=list)


class KnowledgeGapItem(BaseModel):
    id: str
    source_type: str
    title: str
    description: str
    monument_slug: str | None = None
    epistemic_note: str | None = None


class RelationshipGraphNode(BaseModel):
    slug: str
    name: str
    category: str
    taluka: str | None = None
    period_label: str


class RelationshipGraphEdge(BaseModel):
    source_slug: str
    target_slug: str
    relationship_type: str
    description: str
    evidence_claim_identifier: str | None = None


class RelationshipGraphOut(BaseModel):
    nodes: list[RelationshipGraphNode] = Field(default_factory=list)
    edges: list[RelationshipGraphEdge] = Field(default_factory=list)


class CuratedStoryOut(BaseModel):
    slug: str
    eyebrow: str
    title: str
    region_focus: str
    duration_label: str
    verification_status: VerificationStatus
    summary: str
    transcript: list[str] = Field(default_factory=list)
    related_monument_slugs: list[str] = Field(default_factory=list)
    source_codes: list[str] = Field(default_factory=list)
