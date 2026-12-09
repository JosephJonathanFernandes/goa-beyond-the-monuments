const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000/api/v1";

export interface ApiEditorialReview {
  id: string;
  entity_type: string;
  entity_id: string;
  entity_label: string;
  origin_type: string;
  submitted_by: string;
  reviewer_name: string | null;
  review_status: string;
  review_notes: string | null;
  submitted_at: string;
  reviewed_at: string | null;
}

export interface MonumentDraftPayload {
  slug: string;
  name: string;
  region: string;
  taluka?: string;
  category: string;
  period_label: string;
  architectural_style?: string;
  primary_materials: string[];
  coordinates_label?: string;
  summary: string;
  historical_background?: string;
  conservation_status?: string;
  known_research_gaps?: string;
  submitted_by: string;
  origin_type: string;
  review_notes?: string;
}

export interface SourceCreatePayload {
  source_code: string;
  title: string;
  author_or_institution: string;
  publication_date?: string;
  source_category: string;
  url_or_archive_ref?: string;
  archive_collection?: string;
  license_or_rights?: string;
  colonial_context_note?: string;
}

export interface ClaimDraftPayload {
  claim_identifier: string;
  monument_slug?: string;
  claim_text: string;
  evidence_category: string;
  verification_status: string;
  epistemic_note?: string;
  source_codes: string[];
  submitted_by: string;
  origin_type: string;
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed with status ${res.status}`);
  }
  return (await res.json()) as T;
}

export async function fetchHealth(): Promise<{ status: string; phase: string }> {
  return requestJson("/health");
}

export async function fetchEditorialReviews(
  reviewStatus?: string
): Promise<ApiEditorialReview[]> {
  const query = reviewStatus ? `?review_status=${encodeURIComponent(reviewStatus)}` : "";
  return requestJson(`/admin/reviews${query}`);
}

export async function submitMonumentDraft(
  payload: MonumentDraftPayload
): Promise<ApiEditorialReview> {
  return requestJson("/admin/monuments", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function registerSource(payload: SourceCreatePayload) {
  return requestJson("/admin/sources", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function submitClaimDraft(
  payload: ClaimDraftPayload
): Promise<ApiEditorialReview> {
  return requestJson("/admin/claims", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function decideEditorialReview(
  reviewId: string,
  decision: "approved" | "changes_requested" | "rejected",
  reviewerName: string,
  reviewNotes?: string
): Promise<ApiEditorialReview> {
  return requestJson(`/admin/reviews/${reviewId}`, {
    method: "PATCH",
    body: JSON.stringify({
      decision,
      reviewer_name: reviewerName,
      review_notes: reviewNotes || undefined,
    }),
  });
}

export interface ApiSourceReference {
  source_code: string;
  title: string;
  author_or_institution: string;
  publication_date: string | null;
  source_category: string;
  url_or_archive_ref: string | null;
  page_reference: string | null;
  relation: string;
}

export interface ApiGroundedStatement {
  text: string;
  epistemic_status: string;
  claim_identifier: string | null;
  monument_slug: string | null;
  source_codes: string[];
}

export interface ApiRetrievedChunk {
  chunk_id: string;
  chunk_type: string;
  title: string;
  excerpt: string;
  monument_slug: string | null;
  epistemic_status: string;
  score: number;
}

export interface ApiAssistantResponse {
  status: "answered_with_evidence" | "insufficient_evidence";
  provider: string;
  answer: string;
  established_facts: ApiGroundedStatement[];
  scholarly_interpretations: ApiGroundedStatement[];
  oral_traditions: ApiGroundedStatement[];
  knowledge_gaps: ApiGroundedStatement[];
  citations: ApiSourceReference[];
  retrieved_chunks: ApiRetrievedChunk[];
  uncertainty_note: string;
}

export interface ApiAssistantStatus {
  status: string;
  provider: string;
  indexed_chunks: number;
  approved_monuments: number;
  approved_claims: number;
  grounding_policy: string;
}

export async function fetchAssistantStatus(): Promise<ApiAssistantStatus> {
  return requestJson("/assistant/status");
}

export async function queryHeritageAssistant(
  question: string,
  monumentSlug?: string,
  topK = 6
): Promise<ApiAssistantResponse> {
  return requestJson("/assistant/query", {
    method: "POST",
    body: JSON.stringify({
      question,
      monument_slug: monumentSlug || undefined,
      top_k: topK,
    }),
  });
}
