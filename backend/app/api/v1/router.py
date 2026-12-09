"""Versioned REST API v1 router (Phase 5 AI Capabilities)."""

from fastapi import APIRouter

from app.api.v1.admin import router as admin_router
from app.api.v1.assistant import router as assistant_router
from app.api.v1.evidence import router as evidence_router
from app.api.v1.monuments import router as monuments_router
from app.api.v1.perspectives import router as perspectives_router
from app.core.config import settings

api_router = APIRouter()


@api_router.get("/health", tags=["system"])
def health_check() -> dict[str, str]:
    """Readiness check for service and phase metadata."""
    return {
        "status": "ok",
        "service": settings.app_name,
        "version": settings.app_version,
        "phase": settings.phase_name,
    }


api_router.include_router(monuments_router)
api_router.include_router(evidence_router)
api_router.include_router(perspectives_router)
api_router.include_router(assistant_router)
api_router.include_router(admin_router)
