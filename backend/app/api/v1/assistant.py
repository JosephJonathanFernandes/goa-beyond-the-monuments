"""Citation-grounded AI Heritage Assistant endpoints."""

from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.models import Claim, Monument
from app.db.session import get_db
from app.rag.generator import run_rag_pipeline
from app.rag.retriever import build_approved_corpus
from app.schemas.heritage import (
    AssistantQueryRequest,
    AssistantQueryResponse,
    AssistantStatusOut,
)

router = APIRouter(prefix="/assistant", tags=["assistant"])


@router.get("/status", response_model=AssistantStatusOut)
def get_assistant_status(db: Session = Depends(get_db)) -> AssistantStatusOut:
    """Return RAG index readiness, corpus counts, and configured LLM provider."""
    chunks = build_approved_corpus(db)
    approved_monuments = (
        db.scalar(
            select(func.count()).select_from(Monument).where(Monument.editorial_status == "approved")
        )
        or 0
    )
    approved_claims = (
        db.scalar(
            select(func.count()).select_from(Claim).where(Claim.editorial_status == "approved")
        )
        or 0
    )
    return AssistantStatusOut(
        status="ok",
        provider=settings.rag_llm_provider,
        indexed_chunks=len(chunks),
        approved_monuments=approved_monuments,
        approved_claims=approved_claims,
        grounding_policy=(
            "Strict retrieval-first synthesis over editorial_status='approved' records only; "
            "explicit refusal when verified evidence is missing."
        ),
    )


@router.post("/query", response_model=AssistantQueryResponse)
def query_assistant(
    payload: AssistantQueryRequest,
    db: Session = Depends(get_db),
) -> AssistantQueryResponse:
    """Answer heritage questions strictly from retrieved approved records and citations."""
    return run_rag_pipeline(db, payload)
