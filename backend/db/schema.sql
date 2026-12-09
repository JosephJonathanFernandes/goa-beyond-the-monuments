-- GOA: BEYOND THE MONUMENTS
-- Authoritative PostgreSQL + PostGIS Schema (Phase 1 Blueprint / Phase 2 Foundation)

CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------------------------------------------------------------------------
-- Enumerated Types (Epistemic Transparency & Editorial Integrity)
-- ---------------------------------------------------------------------------

CREATE TYPE evidence_category AS ENUM (
    'primary_source',
    'archaeological_evidence',
    'academic_publication',
    'government_documentation',
    'museum_institutional',
    'oral_history',
    'secondary_source'
);

CREATE TYPE verification_status AS ENUM (
    'verified',
    'scholarly_interpretation',
    'oral_tradition',
    'disputed',
    'unverified',
    'unknown_gap'
);

CREATE TYPE editorial_status AS ENUM (
    'draft',
    'in_review',
    'approved',
    'changes_requested',
    'rejected',
    'archived'
);

CREATE TYPE date_precision AS ENUM (
    'exact',
    'circa',
    'century',
    'disputed',
    'unknown'
);

CREATE TYPE source_relation AS ENUM (
    'supports',
    'conflicts',
    'contextualizes'
);

CREATE TYPE media_asset_type AS ENUM (
    'archival_photo',
    'present_photo',
    'architectural_drawing',
    'document_scan',
    'audio_recording'
);

-- ---------------------------------------------------------------------------
-- Core Heritage Entities
-- ---------------------------------------------------------------------------

CREATE TABLE monuments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(160) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    alternate_names TEXT[] NOT NULL DEFAULT '{}',
    region VARCHAR(120) NOT NULL,
    taluka VARCHAR(120),
    category VARCHAR(100) NOT NULL,
    period_label VARCHAR(160) NOT NULL,
    architectural_style VARCHAR(160),
    primary_materials TEXT[] NOT NULL DEFAULT '{}',
    coordinates GEOGRAPHY(POINT, 4326),
    summary TEXT NOT NULL,
    historical_background TEXT,
    cultural_significance TEXT,
    conservation_status TEXT,
    known_research_gaps TEXT,
    editorial_status editorial_status NOT NULL DEFAULT 'draft',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_monuments_coordinates ON monuments USING GIST (coordinates);
CREATE INDEX idx_monuments_category ON monuments (category);
CREATE INDEX idx_monuments_region ON monuments (region);

CREATE TABLE historical_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    monument_id UUID REFERENCES monuments(id) ON DELETE CASCADE,
    era_slug VARCHAR(120) NOT NULL,
    title VARCHAR(255) NOT NULL,
    year_start INTEGER,
    year_end INTEGER,
    precision date_precision NOT NULL DEFAULT 'circa',
    description TEXT NOT NULL,
    editorial_status editorial_status NOT NULL DEFAULT 'draft',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_events_monument ON historical_events (monument_id);
CREATE INDEX idx_events_era ON historical_events (era_slug);

CREATE TABLE sources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_code VARCHAR(64) UNIQUE NOT NULL,
    title VARCHAR(500) NOT NULL,
    author_or_institution VARCHAR(255) NOT NULL,
    publication_date VARCHAR(80),
    source_category evidence_category NOT NULL,
    url_or_archive_ref TEXT,
    archive_collection VARCHAR(255),
    license_or_rights VARCHAR(255),
    colonial_context_note TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE claims (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    claim_identifier VARCHAR(64) UNIQUE NOT NULL,
    monument_id UUID REFERENCES monuments(id) ON DELETE SET NULL,
    claim_text TEXT NOT NULL,
    category evidence_category NOT NULL,
    status verification_status NOT NULL DEFAULT 'unverified',
    epistemic_note TEXT,
    last_reviewed_at TIMESTAMPTZ,
    editorial_status editorial_status NOT NULL DEFAULT 'draft',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_claims_monument ON claims (monument_id);
CREATE INDEX idx_claims_status ON claims (status);

CREATE TABLE claim_sources (
    claim_id UUID NOT NULL REFERENCES claims(id) ON DELETE CASCADE,
    source_id UUID NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
    relation source_relation NOT NULL DEFAULT 'supports',
    page_reference VARCHAR(80),
    excerpt_note TEXT,
    PRIMARY KEY (claim_id, source_id, relation)
);

-- ---------------------------------------------------------------------------
-- Historical Perspectives & Architectural Exploration
-- ---------------------------------------------------------------------------

CREATE TABLE perspectives (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(160) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    subject_summary TEXT NOT NULL,
    established_facts TEXT NOT NULL,
    open_questions TEXT,
    editorial_status editorial_status NOT NULL DEFAULT 'draft',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE perspective_claims (
    perspective_id UUID NOT NULL REFERENCES perspectives(id) ON DELETE CASCADE,
    claim_id UUID NOT NULL REFERENCES claims(id) ON DELETE CASCADE,
    interpretation_label VARCHAR(160) NOT NULL,
    PRIMARY KEY (perspective_id, claim_id)
);

CREATE TABLE architectural_elements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    monument_id UUID NOT NULL REFERENCES monuments(id) ON DELETE CASCADE,
    element_name VARCHAR(200) NOT NULL,
    style VARCHAR(160),
    materials TEXT[] NOT NULL DEFAULT '{}',
    structural_role TEXT,
    description TEXT NOT NULL,
    annotation_x NUMERIC(5, 2),
    annotation_y NUMERIC(5, 2),
    editorial_status editorial_status NOT NULL DEFAULT 'draft'
);

-- ---------------------------------------------------------------------------
-- Media Attribution, Monument Connections & Editorial Audit Trail
-- ---------------------------------------------------------------------------

CREATE TABLE media_assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    monument_id UUID REFERENCES monuments(id) ON DELETE SET NULL,
    asset_type media_asset_type NOT NULL,
    title VARCHAR(255) NOT NULL,
    caption TEXT NOT NULL,
    alt_text TEXT NOT NULL,
    capture_year VARCHAR(40),
    attribution VARCHAR(255) NOT NULL,
    license VARCHAR(160) NOT NULL,
    archive_reference TEXT,
    storage_url TEXT,
    is_verified_authentic BOOLEAN NOT NULL DEFAULT FALSE,
    editorial_status editorial_status NOT NULL DEFAULT 'draft',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE monument_relations (
    source_monument_id UUID NOT NULL REFERENCES monuments(id) ON DELETE CASCADE,
    target_monument_id UUID NOT NULL REFERENCES monuments(id) ON DELETE CASCADE,
    relationship_type VARCHAR(120) NOT NULL,
    description TEXT NOT NULL,
    evidence_claim_id UUID REFERENCES claims(id) ON DELETE SET NULL,
    PRIMARY KEY (source_monument_id, target_monument_id, relationship_type),
    CHECK (source_monument_id <> target_monument_id)
);

CREATE TABLE editorial_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type VARCHAR(80) NOT NULL,
    entity_id UUID NOT NULL,
    origin_type VARCHAR(64) NOT NULL DEFAULT 'curated_research',
    submitted_by VARCHAR(160) NOT NULL,
    reviewer_name VARCHAR(160),
    review_status editorial_status NOT NULL DEFAULT 'in_review',
    review_notes TEXT,
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reviewed_at TIMESTAMPTZ
);

CREATE INDEX idx_editorial_reviews_entity ON editorial_reviews (entity_type, entity_id);
