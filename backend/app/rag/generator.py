"""Source-aware RAG answer generation with strict epistemic guardrails."""

from abc import ABC, abstractmethod

import httpx
from sqlalchemy.orm import Session

from app.core.config import settings
from app.rag.retriever import KnowledgeChunk, retrieve_relevant_chunks
from app.schemas.heritage import (
    AssistantQueryRequest,
    AssistantQueryResponse,
    GroundedStatement,
    RetrievedChunkOut,
    SourceReference,
)


def _deduplicate_sources(chunks: list[KnowledgeChunk]) -> list[SourceReference]:
    seen: set[str] = set()
    citations: list[SourceReference] = []
    for chunk in chunks:
        for ref in chunk.source_refs:
            if ref.source_code not in seen:
                seen.add(ref.source_code)
                citations.append(ref)
    return citations


def _categorize_statements(
    chunks: list[KnowledgeChunk],
) -> tuple[
    list[GroundedStatement],
    list[GroundedStatement],
    list[GroundedStatement],
    list[GroundedStatement],
]:
    established: list[GroundedStatement] = []
    interpretations: list[GroundedStatement] = []
    oral: list[GroundedStatement] = []
    gaps: list[GroundedStatement] = []

    seen_texts: set[str] = set()
    for chunk in chunks:
        if chunk.content in seen_texts:
            continue
        seen_texts.add(chunk.content)
        stmt = GroundedStatement(
            text=chunk.content,
            epistemic_status=chunk.epistemic_status,
            claim_identifier=chunk.claim_identifier,
            monument_slug=chunk.monument_slug,
            source_codes=[ref.source_code for ref in chunk.source_refs],
        )
        if chunk.epistemic_status in {"unknown_gap", "evidence_gap"} or chunk.chunk_type == "knowledge_gap":
            gaps.append(stmt)
        elif chunk.epistemic_status == "oral_tradition":
            oral.append(stmt)
        elif chunk.epistemic_status in {"scholarly_interpretation", "disputed"}:
            interpretations.append(stmt)
        else:
            established.append(stmt)

    return established, interpretations, oral, gaps


class BaseRAGGenerator(ABC):
    """Configurable generator interface for local deterministic or external LLM backends."""

    @abstractmethod
    def generate(
        self,
        question: str,
        scored_chunks: list[tuple[KnowledgeChunk, float]],
    ) -> AssistantQueryResponse:
        """Synthesize a citation-grounded response solely from retrieved chunks."""


class DeterministicGroundedGenerator(BaseRAGGenerator):
    """Zero-hallucination deterministic synthesis strictly from curated approved chunks."""

    def generate(
        self,
        question: str,
        scored_chunks: list[tuple[KnowledgeChunk, float]],
    ) -> AssistantQueryResponse:
        if not scored_chunks:
            return AssistantQueryResponse(
                status="insufficient_evidence",
                provider="deterministic",
                answer=(
                    "Insufficient verified evidence in the curated Goa heritage knowledge base to "
                    "answer this question reliably. To maintain historical integrity, this assistant "
                    "does not speculate or draw from unverified general model memory."
                ),
                established_facts=[],
                scholarly_interpretations=[],
                oral_traditions=[],
                knowledge_gaps=[],
                citations=[],
                retrieved_chunks=[],
                uncertainty_note=(
                    f"No approved monument, claim, or archival record met the retrieval threshold for: '{question}'."
                ),
            )

        chunks = [c for c, _ in scored_chunks]
        established, interpretations, oral, gaps = _categorize_statements(chunks)
        citations = _deduplicate_sources(chunks)

        summary_parts: list[str] = []
        for stmt in (established + interpretations + oral + gaps)[:3]:
            tag = (
                f"[{stmt.claim_identifier}]"
                if stmt.claim_identifier
                else (f"[{', '.join(stmt.source_codes[:2])}]" if stmt.source_codes else "")
            )
            summary_parts.append(f"{stmt.text} {tag}".strip())

        uncertainty_note = (
            "Answer synthesized strictly from approved database records. "
            "Explicit research gaps are surfaced separately below."
            if gaps
            else "All statements above are bounded to approved heritage records and attached citations."
        )

        return AssistantQueryResponse(
            status="answered_with_evidence",
            provider="deterministic",
            answer=" ".join(summary_parts),
            established_facts=established,
            scholarly_interpretations=interpretations,
            oral_traditions=oral,
            knowledge_gaps=gaps,
            citations=citations,
            retrieved_chunks=[
                RetrievedChunkOut(
                    chunk_id=chunk.chunk_id,
                    chunk_type=chunk.chunk_type,
                    title=chunk.title,
                    excerpt=chunk.content[:220] + ("..." if len(chunk.content) > 220 else ""),
                    monument_slug=chunk.monument_slug,
                    epistemic_status=chunk.epistemic_status,
                    score=score,
                )
                for chunk, score in scored_chunks
            ],
            uncertainty_note=uncertainty_note,
        )


class ExternalLLMGenerator(BaseRAGGenerator):
    """Configurable external LLM synthesis (OpenAI-compatible or Gemini) constrained to retrieved context."""

    def __init__(self) -> None:
        self._fallback = DeterministicGroundedGenerator()

    def generate(
        self,
        question: str,
        scored_chunks: list[tuple[KnowledgeChunk, float]],
    ) -> AssistantQueryResponse:
        base_response = self._fallback.generate(question, scored_chunks)
        if base_response.status == "insufficient_evidence" or not settings.rag_api_key:
            return base_response

        context_lines = []
        for chunk, _ in scored_chunks:
            codes = ", ".join(r.source_code for r in chunk.source_refs) or "No direct source"
            context_lines.append(
                f"- [{chunk.chunk_id} | status={chunk.epistemic_status} | sources={codes}] {chunk.content}"
            )
        system_prompt = (
            "You are the GOA: BEYOND THE MONUMENTS Heritage Assistant. "
            "Answer ONLY using the provided retrieved context passages. "
            "Distinguish verified facts from scholarly interpretations, oral traditions, and knowledge gaps. "
            "Cite source codes in brackets like [SRC-ASI-GOA]. Never invent dates or citations."
        )
        user_prompt = f"Context:\n{chr(10).join(context_lines)}\n\nQuestion: {question}"

        try:
            if settings.rag_llm_provider == "openai_compatible":
                endpoint = (
                    settings.rag_api_base_url or "https://api.openai.com/v1"
                ).rstrip("/") + "/chat/completions"
                resp = httpx.post(
                    endpoint,
                    headers={"Authorization": f"Bearer {settings.rag_api_key}"},
                    json={
                        "model": settings.rag_model,
                        "temperature": 0.1,
                        "messages": [
                            {"role": "system", "content": system_prompt},
                            {"role": "user", "content": user_prompt},
                        ],
                    },
                    timeout=20.0,
                )
                resp.raise_for_status()
                text = resp.json()["choices"][0]["message"]["content"].strip()
                base_response.answer = text
                base_response.provider = f"openai_compatible:{settings.rag_model}"
                return base_response

            if settings.rag_llm_provider == "gemini":
                endpoint = (
                    f"https://generativelanguage.googleapis.com/v1beta/models/"
                    f"{settings.rag_model}:generateContent?key={settings.rag_api_key}"
                )
                resp = httpx.post(
                    endpoint,
                    json={
                        "contents": [{"parts": [{"text": f"{system_prompt}\n\n{user_prompt}"}]}],
                        "generationConfig": {"temperature": 0.1},
                    },
                    timeout=20.0,
                )
                resp.raise_for_status()
                text = resp.json()["candidates"][0]["content"]["parts"][0]["text"].strip()
                base_response.answer = text
                base_response.provider = f"gemini:{settings.rag_model}"
                return base_response
        except Exception:
            # Fail safe to deterministic grounded synthesis
            return base_response

        return base_response


def get_generator() -> BaseRAGGenerator:
    if settings.rag_llm_provider in {"openai_compatible", "gemini"} and settings.rag_api_key:
        return ExternalLLMGenerator()
    return DeterministicGroundedGenerator()


def run_rag_pipeline(db: Session, payload: AssistantQueryRequest) -> AssistantQueryResponse:
    """Execute end-to-end semantic retrieval and citation-grounded generation."""
    scored_chunks = retrieve_relevant_chunks(
        db=db,
        question=payload.question,
        monument_slug=payload.monument_slug,
        top_k=payload.top_k,
    )
    generator = get_generator()
    return generator.generate(payload.question, scored_chunks)
