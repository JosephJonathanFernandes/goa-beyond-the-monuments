"""FastAPI application entrypoint for GOA: BEYOND THE MONUMENTS."""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import api_router
from app.core.config import settings
from app.db.seed import seed_database
from app.db.session import SessionLocal, init_db


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Initialize schema and idempotently seed verified baseline records on startup."""
    init_db()
    with SessionLocal() as db:
        seed_database(db)
    yield


def create_application() -> FastAPI:
    """Instantiate and configure the FastAPI application."""
    application = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description=(
            "Evidence-based digital heritage API for Goa, India. "
            "Enforces claim-level provenance, epistemic transparency, and editorial verification."
        ),
        lifespan=lifespan,
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    application.include_router(api_router, prefix=settings.api_v1_prefix)
    return application


app = create_application()
