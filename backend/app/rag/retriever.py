"""Embedding-based semantic retriever indexing strictly approved heritage records."""

from collections import Counter
from dataclasses import dataclass, field
import math
import re

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.db.models import (
    ArchitecturalElement,
    Claim,
    ClaimSource,
    HistoricalEvent,
    Monument,
    MonumentRelation,
    Perspective,
    PerspectiveClaim,
)
from app.schemas.heritage import SourceReference

MIN_RELEVANCE_SCORE = 0.14

STOP_WORDS = frozenset(
    {
        "a",
        "an",
        "and",
        "are",
        "as",
        "at",
        "be",
        "by",
        "did",
        "do",
        "does",
        "for",
        "from",
        "how",
        "in",
        "into",
        "is",
        "it",
        "of",
        "on",
        "or",
        "still",
        "that",
        "the",
        "their",
        "there",
        "these",
        "this",
        "to",
        "was",
        "were",
        "what",
        "when",
        "where",
        "which",
        "who",
        "why",
        "with",
        "about",
        "over",
        "tell",
        "me",
        "can",
        "identified",
    }
)

DOMAIN_SYNONYMS: dict[str, tuple[str, ...]] = {
    "water": ("spring", "cistern", "aguada", "tank", "reservoir", "hydraulic"),
    "spring": ("water", "cistern", "aguada", "reservoir"),
    "cistern": ("water", "spring", "aguada", "reservoir"),
    "stone": ("basalt", "laterite", "masonry", "schist", "brick"),
    "basalt": ("stone", "masonry", "schist", "temple", "tambdi"),
    "laterite": ("stone", "masonry", "plaster", "petroglyph"),
    "architecture": ("architectural", "style", "masonry", "facade", "shikhara", "bastion", "vault"),
    "architectural": ("architecture", "style", "masonry", "facade", "shikhara", "bastion"),
    "influences": ("style", "architectural", "mannerist", "kadamba", "yadava", "bijapur"),
    "disagree": ("debate", "debated", "competing", "interpretation", "unresolved", "unknown"),
    "disagreements": ("debate", "debated", "competing", "interpretation", "unresolved"),
    "know": ("unresolved", "unknown", "gap", "debated", "chronology"),
    "unknown": ("unresolved", "gap", "debated", "chronology"),
    "connected": ("relation", "corridor", "pair", "precinct", "adjacent", "linked"),
    "related": ("relation", "corridor", "pair", "precinct", "connected"),
    "changed": ("transformation", "plaster", "collapsed", "restoration", "conservation", "1776"),
    "centuries": ("period", "century", "era", "timeline", "transformation", "conservation"),
    "constructed": ("built", "construction", "completed", "begun", "erected", "patronage"),
    "built": ("constructed", "construction", "completed", "begun", "erected"),
}


@dataclass
class KnowledgeChunk:
    chunk_id: str
    chunk_type: str
    title: str
    content: str
    monument_slug: str | None
    claim_identifier: str | None
    epistemic_status: str
    source_refs: list[SourceReference] = field(default_factory=list)


def _source_ref_from_link(link: ClaimSource) -> SourceReference:
    src = link.source
    return SourceReference(
        source_code=src.source_code,
        title=src.title,
        author_or_institution=src.author_or_institution,
        publication_date=src.publication_date,
        source_category=src.source_category,
        url_or_archive_ref=src.url_or_archive_ref,
        page_reference=link.page_reference,
        relation=link.relation,
    )


def build_approved_corpus(db: Session) -> list[KnowledgeChunk]:
    """Assemble searchable chunks strictly from editorial_status == 'approved' records."""
    chunks: list[KnowledgeChunk] = []

    monuments = db.scalars(
        select(Monument)
        .where(Monument.editorial_status == "approved")
        .options(
            selectinload(Monument.events),
            selectinload(Monument.architectural_elements),
            selectinload(Monument.claims)
            .selectinload(Claim.source_links)
            .selectinload(ClaimSource.source),
        )
        .order_by(Monument.plate_number)
    ).all()
    monument_by_id = {m.id: m for m in monuments}

    # Map each monument's approved claims' sources so monument-level chunks stay source-linked
    monument_sources: dict[str, list[SourceReference]] = {}
    for m in monuments:
        seen_codes: set[str] = set()
        refs: list[SourceReference] = []
        for clm in m.claims:
            if clm.editorial_status != "approved":
                continue
            for link in clm.source_links:
                if link.source.source_code not in seen_codes:
                    seen_codes.add(link.source.source_code)
                    refs.append(_source_ref_from_link(link))
        monument_sources[m.id] = refs

        overview_parts = [
            f"{m.name} ({m.category}, {m.region}, {m.taluka or ''} Taluka, {m.period_label}).",
            m.summary,
        ]
        if m.historical_background:
            overview_parts.append(m.historical_background)
        if m.cultural_significance:
            overview_parts.append(m.cultural_significance)
        if m.conservation_status:
            overview_parts.append(f"Conservation: {m.conservation_status}")

        chunks.append(
            KnowledgeChunk(
                chunk_id=f"MON-{m.slug}",
                chunk_type="monument_overview",
                title=f"{m.name} — Overview & Context",
                content=" ".join(overview_parts),
                monument_slug=m.slug,
                claim_identifier=None,
                epistemic_status=m.verification_status,
                source_refs=refs,
            )
        )

        if m.known_research_gaps:
            chunks.append(
                KnowledgeChunk(
                    chunk_id=f"MON-GAP-{m.slug}",
                    chunk_type="knowledge_gap",
                    title=f"{m.name} — Known Research Gap",
                    content=f"{m.name}: {m.known_research_gaps}",
                    monument_slug=m.slug,
                    claim_identifier=None,
                    epistemic_status="unknown_gap",
                    source_refs=refs,
                )
            )

        for idx, el in enumerate(m.architectural_elements, start=1):
            if el.editorial_status != "approved":
                continue
            mats = ", ".join(el.materials)
            chunks.append(
                KnowledgeChunk(
                    chunk_id=f"ARCH-{m.slug}-{idx}",
                    chunk_type="architecture",
                    title=f"{m.name} — {el.element_name}",
                    content=(
                        f"Architectural element of {m.name} ({m.architectural_style or ''}): "
                        f"{el.element_name} ({el.style or ''}). Role: {el.structural_role or ''}. "
                        f"Materials: {mats}. {el.description}"
                    ),
                    monument_slug=m.slug,
                    claim_identifier=None,
                    epistemic_status="verified",
                    source_refs=refs,
                )
            )

        for idx, ev in enumerate(m.events, start=1):
            if ev.editorial_status != "approved":
                continue
            year_txt = (
                f"{ev.year_start}"
                if ev.year_start == ev.year_end or ev.year_end is None
                else f"{ev.year_start}–{ev.year_end}"
            )
            chunks.append(
                KnowledgeChunk(
                    chunk_id=f"EVT-{m.slug}-{idx}",
                    chunk_type="historical_event",
                    title=f"{m.name} — {ev.title} ({year_txt})",
                    content=f"Timeline event for {m.name} ({year_txt}, {ev.precision}): {ev.title}. {ev.description}",
                    monument_slug=m.slug,
                    claim_identifier=None,
                    epistemic_status="scholarly_interpretation"
                    if ev.precision == "disputed"
                    else "verified",
                    source_refs=refs,
                )
            )

    # Approved Claims
    claims = db.scalars(
        select(Claim)
        .where(Claim.editorial_status == "approved")
        .options(
            selectinload(Claim.monument),
            selectinload(Claim.source_links).selectinload(ClaimSource.source),
        )
        .order_by(Claim.claim_identifier)
    ).all()
    for clm in claims:
        if clm.monument and clm.monument.editorial_status != "approved":
            continue
        m_slug = clm.monument.slug if clm.monument else None
        m_name = clm.monument.name if clm.monument else "Goa Heritage"
        refs = [_source_ref_from_link(link) for link in clm.source_links]
        chunks.append(
            KnowledgeChunk(
                chunk_id=f"CLM-{clm.claim_identifier}",
                chunk_type="claim",
                title=f"{clm.claim_identifier} ({m_name})",
                content=f"{m_name}: {clm.claim_text} {clm.epistemic_note or ''}".strip(),
                monument_slug=m_slug,
                claim_identifier=clm.claim_identifier,
                epistemic_status=clm.verification_status,
                source_refs=refs,
            )
        )

    # Approved Perspectives
    perspectives = db.scalars(
        select(Perspective)
        .where(Perspective.editorial_status == "approved")
        .options(
            selectinload(Perspective.claim_links)
            .selectinload(PerspectiveClaim.claim)
            .selectinload(Claim.source_links)
            .selectinload(ClaimSource.source)
        )
    ).all()
    for p in perspectives:
        p_refs: list[SourceReference] = []
        seen_codes: set[str] = set()
        for p_link in p.claim_links:
            if p_link.claim and p_link.claim.editorial_status == "approved":
                for s_link in p_link.claim.source_links:
                    if s_link.source.source_code not in seen_codes:
                        seen_codes.add(s_link.source.source_code)
                        p_refs.append(_source_ref_from_link(s_link))
        chunks.append(
            KnowledgeChunk(
                chunk_id=f"PERSP-{p.slug}",
                chunk_type="perspective",
                title=f"Perspective: {p.title}",
                content=(
                    f"{p.title}. {p.subject_summary} Established facts: {p.established_facts} "
                    f"Open questions: {p.open_questions or ''}"
                ),
                monument_slug=None,
                claim_identifier=None,
                epistemic_status="scholarly_interpretation",
                source_refs=p_refs,
            )
        )

    # Approved Monument Relations
    relations = db.scalars(select(MonumentRelation)).all()
    for idx, rel in enumerate(relations, start=1):
        src_m = monument_by_id.get(rel.source_monument_id)
        tgt_m = monument_by_id.get(rel.target_monument_id)
        if not src_m or not tgt_m:
            continue
        rel_refs = monument_sources.get(src_m.id, []) or monument_sources.get(tgt_m.id, [])
        chunks.append(
            KnowledgeChunk(
                chunk_id=f"REL-{idx}-{src_m.slug}",
                chunk_type="relationship",
                title=f"Connection: {src_m.name} ↔ {tgt_m.name}",
                content=(
                    f"Historical relationship ({rel.relationship_type}) between {src_m.name} "
                    f"and {tgt_m.name}: {rel.description}"
                ),
                monument_slug=src_m.slug,
                claim_identifier=None,
                epistemic_status="verified",
                source_refs=rel_refs,
            )
        )

    return chunks


class LocalSemanticEmbedder:
    """TF-IDF word + character trigram embedder with domain synonym expansion."""

    @staticmethod
    def _tokenize(text: str, expand_synonyms: bool = False) -> list[str]:
        raw_words = re.findall(r"[a-z0-9]+", text.lower())
        tokens: list[str] = []
        for w in raw_words:
            if w in STOP_WORDS or len(w) <= 1:
                continue
            tokens.append(f"w:{w}")
            if len(w) >= 4:
                for i in range(len(w) - 2):
                    tokens.append(f"g:{w[i : i + 3]}")
            if expand_synonyms and w in DOMAIN_SYNONYMS:
                for syn in DOMAIN_SYNONYMS[w]:
                    tokens.append(f"w:{syn}")
        return tokens

    def rank(
        self,
        question: str,
        chunks: list[KnowledgeChunk],
        monument_slug: str | None = None,
    ) -> list[tuple[KnowledgeChunk, float]]:
        if not chunks:
            return []

        doc_tokens = [self._tokenize(f"{c.title} {c.content}") for c in chunks]
        n_docs = len(doc_tokens)
        df: Counter[str] = Counter()
        for toks in doc_tokens:
            df.update(set(toks))

        idf = {tok: math.log((n_docs + 1) / (freq + 1)) + 1.0 for tok, freq in df.items()}

        def vectorize(toks: list[str]) -> tuple[dict[str, float], float]:
            tf = Counter(toks)
            vec: dict[str, float] = {}
            sq_sum = 0.0
            for tok, count in tf.items():
                weight = (1.0 + math.log(count)) * idf.get(tok, 1.0)
                if tok.startswith("w:"):
                    weight *= 1.8
                vec[tok] = weight
                sq_sum += weight * weight
            return vec, math.sqrt(sq_sum) if sq_sum > 0 else 1.0

        q_toks = self._tokenize(question, expand_synonyms=True)
        q_vec, q_norm = vectorize(q_toks)
        if not q_vec:
            return []

        scored: list[tuple[KnowledgeChunk, float]] = []
        for chunk, d_toks in zip(chunks, doc_tokens):
            d_vec, d_norm = vectorize(d_toks)
            dot = sum(val * d_vec.get(tok, 0.0) for tok, val in q_vec.items())
            base_score = dot / (q_norm * d_norm)

            # Contextual boost only when the query matches the selected monument domain/question
            final_score = base_score
            if monument_slug and chunk.monument_slug == monument_slug and base_score >= 0.04:
                final_score += 0.14
            elif monument_slug and chunk.monument_slug == monument_slug:
                # If user asks a generic contextual question about the chosen monument
                # (e.g., "What changed over the centuries?") check domain-question tokens
                has_domain_intent = any(
                    tok.removeprefix("w:") in DOMAIN_SYNONYMS for tok in q_toks if tok.startswith("w:")
                )
                if has_domain_intent:
                    final_score += 0.16

            if final_score >= MIN_RELEVANCE_SCORE:
                scored.append((chunk, round(min(final_score, 1.0), 4)))

        scored.sort(key=lambda pair: pair[1], reverse=True)
        return scored


def retrieve_relevant_chunks(
    db: Session,
    question: str,
    monument_slug: str | None = None,
    top_k: int = 6,
) -> list[tuple[KnowledgeChunk, float]]:
    """Build approved corpus and return top-k chunks exceeding the relevance threshold."""
    corpus = build_approved_corpus(db)
    embedder = LocalSemanticEmbedder()
    ranked = embedder.rank(question, corpus, monument_slug=monument_slug)
    return ranked[:top_k]
