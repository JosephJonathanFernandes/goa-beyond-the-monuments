"""Automated verification tests for Phase 2 Heritage Knowledge System."""

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.db.seed import seed_database
from app.db.session import Base, get_db
from app.main import create_application


@pytest.fixture()
def client(tmp_path):
    db_file = tmp_path / "test_goa_heritage.db"
    test_engine = create_engine(
        f"sqlite:///{db_file}",
        connect_args={"check_same_thread": False},
        future=True,
    )
    TestSession = sessionmaker(
        bind=test_engine, autoflush=False, autocommit=False, expire_on_commit=False
    )

    import app.db.models  # noqa: F401

    Base.metadata.create_all(bind=test_engine)
    with TestSession() as db:
        seed_database(db)

    application = create_application()

    def override_get_db():
        with TestSession() as db:
            yield db

    application.dependency_overrides[get_db] = override_get_db
    with TestClient(application) as test_client:
        yield test_client


def test_health_reports_phase_6(client: TestClient):
    resp = client.get("/api/v1/health")
    assert resp.status_code == 200
    body = resp.json()
    assert body["status"] == "ok"
    assert body["phase"] == "phase-6-immersive-experience"


def test_seeded_corpus_returns_8_approved_monuments_and_7_sources(client: TestClient):
    monuments_resp = client.get("/api/v1/monuments")
    assert monuments_resp.status_code == 200
    monuments = monuments_resp.json()
    assert len(monuments) == 8
    slugs = {m["slug"] for m in monuments}
    assert "tambdi-surla-mahadeva-temple" in slugs
    assert "cabo-de-rama-fort-draft" not in slugs

    sources_resp = client.get("/api/v1/sources")
    assert sources_resp.status_code == 200
    assert len(sources_resp.json()) == 7


def test_monument_dossier_and_claim_provenance(client: TestClient):
    detail_resp = client.get("/api/v1/monuments/basilica-of-bom-jesus")
    assert detail_resp.status_code == 200
    detail = detail_resp.json()
    assert detail["name"] == "Basilica of Bom Jesus"
    assert len(detail["events"]) >= 2
    assert len(detail["claims"]) >= 1
    assert len(detail["related_monuments"]) >= 1

    claim_resp = client.get("/api/v1/claims/CLM-TS-004")
    assert claim_resp.status_code == 200
    claim = claim_resp.json()
    assert claim["verification_status"] == "scholarly_interpretation"
    assert len(claim["sources"]) == 2


def test_editorial_workflow_requires_human_approval_before_publishing(client: TestClient):
    draft_payload = {
        "slug": "chapora-fort-test",
        "name": "Chapora Fort",
        "region": "Chapora headland",
        "taluka": "Bardez",
        "category": "Fort",
        "period_label": "Rebuilt 1717 CE",
        "architectural_style": "Coastal Laterite Bastion",
        "primary_materials": ["Laterite masonry"],
        "summary": "Headland fort overlooking the Chapora estuary with earlier Adil Shahi and Portuguese phases.",
        "submitted_by": "Research Assistant",
        "origin_type": "ai_assisted_draft",
    }
    create_resp = client.post("/api/v1/admin/monuments", json=draft_payload)
    assert create_resp.status_code == 201
    review = create_resp.json()
    assert review["review_status"] == "in_review"
    assert review["origin_type"] == "ai_assisted_draft"

    # Draft must NOT be visible on public monument endpoints yet
    assert client.get("/api/v1/monuments/chapora-fort-test").status_code == 404
    public_slugs = {m["slug"] for m in client.get("/api/v1/monuments").json()}
    assert "chapora-fort-test" not in public_slugs

    # Explicit editorial approval publishes the monument
    approve_resp = client.patch(
        f"/api/v1/admin/reviews/{review['id']}",
        json={
            "decision": "approved",
            "reviewer_name": "Dr. A. Historian",
            "review_notes": "Verified against ASI & State Archaeology records.",
        },
    )
    assert approve_resp.status_code == 200
    assert approve_resp.json()["review_status"] == "approved"

    published_resp = client.get("/api/v1/monuments/chapora-fort-test")
    assert published_resp.status_code == 200
    assert published_resp.json()["editorial_status"] == "approved"


def test_spatial_bbox_multi_facet_and_architecture_endpoint(client: TestClient):
    # Bounding box tightly enclosing Old Goa (Tiswadi)
    old_goa_resp = client.get("/api/v1/monuments?bbox=73.90,15.49,73.93,15.52")
    assert old_goa_resp.status_code == 200
    old_goa_slugs = {m["slug"] for m in old_goa_resp.json()}
    assert "basilica-of-bom-jesus" in old_goa_slugs
    assert "se-cathedral-old-goa" in old_goa_slugs
    assert "tambdi-surla-mahadeva-temple" not in old_goa_slugs

    # Invalid bbox returns 422
    assert client.get("/api/v1/monuments?bbox=invalid").status_code == 422

    # Period / style filtering
    style_resp = client.get("/api/v1/monuments?style=Kadamba")
    assert style_resp.status_code == 200
    style_slugs = {m["slug"] for m in style_resp.json()}
    assert "tambdi-surla-mahadeva-temple" in style_slugs

    # Architecture annotation coordinates
    arch_resp = client.get("/api/v1/monuments/tambdi-surla-mahadeva-temple/architecture")
    assert arch_resp.status_code == 200
    elements = arch_resp.json()
    assert len(elements) == 2
    assert all(el["annotation_x"] is not None and el["annotation_y"] is not None for el in elements)


def test_perspectives_knowledge_gaps_and_relationship_graph(client: TestClient):
    persp_resp = client.get("/api/v1/perspectives")
    assert persp_resp.status_code == 200
    perspectives = persp_resp.json()
    assert len(perspectives) == 4

    ela_resp = client.get("/api/v1/perspectives/old-goa-pre-portuguese-ela")
    assert ela_resp.status_code == 200
    ela = ela_resp.json()
    assert len(ela["claims"]) == 3
    assert any(c["claim"]["verification_status"] == "unknown_gap" for c in ela["claims"])

    gaps_resp = client.get("/api/v1/knowledge-gaps")
    assert gaps_resp.status_code == 200
    gaps = gaps_resp.json()
    assert len(gaps) >= 10
    assert any(g["id"] == "GAP-CH-002" for g in gaps)

    rel_resp = client.get("/api/v1/relations")
    assert rel_resp.status_code == 200
    graph = rel_resp.json()
    assert len(graph["nodes"]) == 8
    assert len(graph["edges"]) == 5
    assert any(e["evidence_claim_identifier"] == "CLM-SM-001" for e in graph["edges"])


def test_rag_assistant_grounding_citations_gaps_and_refusals(client: TestClient):
    status_resp = client.get("/api/v1/assistant/status")
    assert status_resp.status_code == 200
    status_body = status_resp.json()
    assert status_body["indexed_chunks"] > 20
    assert status_body["approved_monuments"] == 8

    # 1. Contextual verified query cites Fort Aguada sources
    aguada_resp = client.post(
        "/api/v1/assistant/query",
        json={
            "question": "Why was Fort Aguada built around a freshwater spring?",
            "monument_slug": "fort-aguada",
        },
    )
    assert aguada_resp.status_code == 200
    aguada = aguada_resp.json()
    assert aguada["status"] == "answered_with_evidence"
    assert len(aguada["established_facts"]) >= 1
    cited_codes = {c["source_code"] for c in aguada["citations"]}
    assert "SRC-ASI-GOA" in cited_codes

    # 2. Knowledge-gap query surfaces explicit gap record
    chandor_resp = client.post(
        "/api/v1/assistant/query",
        json={"question": "What do historians still not know about Chandor Chandrapura?"},
    )
    assert chandor_resp.status_code == 200
    chandor = chandor_resp.json()
    assert chandor["status"] == "answered_with_evidence"
    assert any(g["claim_identifier"] == "GAP-CH-002" for g in chandor["knowledge_gaps"])

    # 3. Out-of-scope query refuses rather than fabricating
    oos_resp = client.post(
        "/api/v1/assistant/query",
        json={"question": "Who won the lunar cricket tournament in 2099?"},
    )
    assert oos_resp.status_code == 200
    oos = oos_resp.json()
    assert oos["status"] == "insufficient_evidence"
    assert oos["citations"] == []

    # 4. Unpublished draft monument ('Cabo de Rama') must NOT leak into RAG answers
    draft_resp = client.post(
        "/api/v1/assistant/query",
        json={"question": "Tell me about Cabo de Rama Fort"},
    )
    assert draft_resp.status_code == 200
    draft_body = draft_resp.json()
    assert draft_body["status"] == "insufficient_evidence"
    assert draft_body["citations"] == []


def test_stories_and_timelines_endpoints(client: TestClient):
    stories_resp = client.get("/api/v1/stories")
    assert stories_resp.status_code == 200
    stories = stories_resp.json()
    assert len(stories) == 4
    assert all(len(s["transcript"]) >= 3 and len(s["source_codes"]) >= 1 for s in stories)

    timelines_resp = client.get("/api/v1/timelines")
    assert timelines_resp.status_code == 200
    events = timelines_resp.json()
    assert len(events) >= 8
