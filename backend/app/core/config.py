"""Application configuration loaded from environment variables."""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Runtime settings for the Goa Heritage API."""

    app_name: str = "GOA: BEYOND THE MONUMENTS API"
    app_version: str = "1.0.0"
    phase_name: str = "phase-6-immersive-experience"
    api_v1_prefix: str = "/api/v1"
    environment: str = "development"
    cors_origins: list[str] = ["http://localhost:3000", "http://127.0.0.1:3000"]
    database_url: str = "sqlite:///./goa_heritage_dev.db"

    # Configurable AI Heritage Assistant (RAG) LLM provider interface
    rag_llm_provider: str = "deterministic"  # deterministic | openai_compatible | gemini
    rag_api_key: str | None = None
    rag_api_base_url: str | None = None
    rag_model: str = "gemini-2.5-flash"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")


settings = Settings()
