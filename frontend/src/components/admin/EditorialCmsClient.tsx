"use client";

import { CheckCircle2, Clock, FilePlus2, RefreshCw, ShieldCheck, XCircle } from "lucide-react";
import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  ApiEditorialReview,
  decideEditorialReview,
  fetchEditorialReviews,
  fetchHealth,
  registerSource,
  submitClaimDraft,
  submitMonumentDraft,
} from "@/lib/api";
import { CURATED_SOURCES } from "@/lib/heritage-data";

type ActiveTab = "queue" | "monument" | "evidence";

export function EditorialCmsClient() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("queue");
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);
  const [reviews, setReviews] = useState<ApiEditorialReview[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("in_review");
  const [reviewerName, setReviewerName] = useState("Curatorial Board");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Monument Draft state
  const [slug, setSlug] = useState("");
  const [name, setName] = useState("");
  const [region, setRegion] = useState("");
  const [taluka, setTaluka] = useState("Tiswadi");
  const [category, setCategory] = useState("Fort");
  const [periodLabel, setPeriodLabel] = useState("");
  const [materialsInput, setMaterialsInput] = useState("Laterite masonry");
  const [summary, setSummary] = useState("");
  const [submittedBy, setSubmittedBy] = useState("Editorial Researcher");
  const [originType, setOriginType] = useState("curated_research");

  // Source & Claim state
  const [sourceCode, setSourceCode] = useState("");
  const [sourceTitle, setSourceTitle] = useState("");
  const [sourceAuthor, setSourceAuthor] = useState("");
  const [sourceCategory, setSourceCategory] = useState("academic_publication");
  const [sourcePubDate, setSourcePubDate] = useState("");
  const [claimId, setClaimId] = useState("");
  const [claimMonumentSlug, setClaimMonumentSlug] = useState("tambdi-surla-mahadeva-temple");
  const [claimText, setClaimText] = useState("");
  const [claimEvidenceCat, setClaimEvidenceCat] = useState("academic_publication");
  const [claimVerification, setClaimVerification] = useState("scholarly_interpretation");
  const [claimSourceCode, setClaimSourceCode] = useState("SRC-ASI-GOA");

  const loadQueue = useCallback(async () => {
    try {
      await fetchHealth();
      const data = await fetchEditorialReviews(
        statusFilter === "all" ? undefined : statusFilter
      );
      setErrorMsg(null);
      setBackendOnline(true);
      setReviews(data);
    } catch {
      setBackendOnline(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    let cancelled = false;
    async function syncQueue() {
      try {
        await fetchHealth();
        const data = await fetchEditorialReviews(
          statusFilter === "all" ? undefined : statusFilter
        );
        if (!cancelled) {
          setErrorMsg(null);
          setBackendOnline(true);
          setReviews(data);
        }
      } catch {
        if (!cancelled) {
          setBackendOnline(false);
        }
      }
    }
    void syncQueue();
    return () => {
      cancelled = true;
    };
  }, [statusFilter]);

  async function handleDecision(
    reviewId: string,
    decision: "approved" | "changes_requested" | "rejected"
  ) {
    setFeedback(null);
    setErrorMsg(null);
    try {
      await decideEditorialReview(reviewId, decision, reviewerName.trim() || "Curatorial Board");
      setFeedback(`Updated review ${reviewId.slice(0, 8)} to '${decision}'.`);
      await loadQueue();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to update review.");
    }
  }

  async function handleMonumentSubmit(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setErrorMsg(null);
    try {
      const review = await submitMonumentDraft({
        slug: slug.trim().toLowerCase(),
        name: name.trim(),
        region: region.trim(),
        taluka: taluka.trim(),
        category,
        period_label: periodLabel.trim(),
        primary_materials: materialsInput
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        summary: summary.trim(),
        submitted_by: submittedBy.trim(),
        origin_type: originType,
      });
      setFeedback(
        `Submitted '${review.entity_label}' as draft (Review ${review.id.slice(0, 8)}). It will not publish until approved.`
      );
      setSlug("");
      setName("");
      setRegion("");
      setPeriodLabel("");
      setSummary("");
      setActiveTab("queue");
      await loadQueue();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Monument draft submission failed.");
    }
  }

  async function handleSourceSubmit(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setErrorMsg(null);
    try {
      await registerSource({
        source_code: sourceCode.trim().toUpperCase(),
        title: sourceTitle.trim(),
        author_or_institution: sourceAuthor.trim(),
        publication_date: sourcePubDate.trim() || undefined,
        source_category: sourceCategory,
      });
      setFeedback(`Registered source ${sourceCode.trim().toUpperCase()}.`);
      setSourceCode("");
      setSourceTitle("");
      setSourceAuthor("");
      setSourcePubDate("");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Source registration failed.");
    }
  }

  async function handleClaimSubmit(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setErrorMsg(null);
    try {
      const review = await submitClaimDraft({
        claim_identifier: claimId.trim().toUpperCase(),
        monument_slug: claimMonumentSlug.trim() || undefined,
        claim_text: claimText.trim(),
        evidence_category: claimEvidenceCat,
        verification_status: claimVerification,
        source_codes: claimSourceCode.trim() ? [claimSourceCode.trim().toUpperCase()] : [],
        submitted_by: submittedBy.trim(),
        origin_type: originType,
      });
      setFeedback(
        `Queued claim '${review.entity_label}' for editorial review (unpublished draft).`
      );
      setClaimId("");
      setClaimText("");
      setActiveTab("queue");
      await loadQueue();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Claim draft submission failed.");
    }
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Connection & Governance Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-hairline bg-paper p-5">
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-5 w-5 text-forest" aria-hidden="true" />
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-forest">
              Editorial Gatekeeper Active
            </p>
            <p className="text-sm text-ink-muted">
              AI-assisted drafts and community contributions enter strictly as{" "}
              <code className="font-mono text-xs text-terracotta">draft / in_review</code> and
              never auto-publish.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center gap-2 border px-3 py-1 font-mono text-xs ${
              backendOnline
                ? "border-forest/30 bg-forest/10 text-forest"
                : "border-terracotta/30 bg-terracotta/10 text-terracotta"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                backendOnline ? "bg-forest" : "bg-terracotta"
              }`}
            />
            {backendOnline === null
              ? "Checking FastAPI..."
              : backendOnline
                ? "FastAPI Connected (127.0.0.1:8000)"
                : "FastAPI Offline — Start uvicorn on :8000"}
          </span>
          <button
            type="button"
            onClick={() => void loadQueue()}
            className="inline-flex items-center gap-1.5 border border-hairline bg-ivory px-3 py-1.5 font-mono text-xs text-ink hover:border-forest"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Refresh
          </button>
        </div>
      </div>

      {feedback ? (
        <div className="border border-forest/30 bg-forest/10 px-4 py-3 text-sm text-forest">
          {feedback}
        </div>
      ) : null}
      {errorMsg ? (
        <div className="border border-terracotta/40 bg-terracotta/10 px-4 py-3 text-sm text-terracotta">
          {errorMsg}
        </div>
      ) : null}

      {/* Tabs */}
      <div className="flex flex-wrap border-b border-hairline">
        {[
          { id: "queue", label: "01. Verification Queue" },
          { id: "monument", label: "02. Submit Monument Draft" },
          { id: "evidence", label: "03. Register Source & Claim" },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as ActiveTab)}
              className={`border-b-2 px-5 py-3 font-mono text-xs uppercase tracking-[0.14em] transition-colors ${
                active
                  ? "border-terracotta bg-paper text-forest"
                  : "border-transparent text-ink-muted hover:text-ink"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Review Queue */}
      {activeTab === "queue" ? (
        <section className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {["in_review", "approved", "changes_requested", "rejected", "all"].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`border px-3 py-1.5 font-mono text-xs uppercase tracking-wider ${
                    statusFilter === st
                      ? "border-forest bg-forest text-paper"
                      : "border-hairline bg-paper text-ink-muted hover:border-forest"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="reviewer-name" className="font-mono text-xs text-ink-muted">
                Reviewer:
              </label>
              <input
                id="reviewer-name"
                type="text"
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
                className="border border-hairline bg-paper px-3 py-1.5 text-sm text-ink"
              />
            </div>
          </div>

          {!backendOnline ? (
            <div className="border border-hairline bg-paper p-8">
              <h2 className="font-serif text-2xl font-semibold text-ink">
                Start the FastAPI Knowledge Service to Moderate Live Queue Items
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Run <code className="font-mono text-xs text-forest">.\.venv\Scripts\uvicorn app.main:app --reload --port 8000</code>{" "}
                inside <code className="font-mono text-xs">backend/</code>, then click{" "}
                <strong>Refresh</strong> above to load live seeded review items (including an
                AI-assisted draft and a community oral history submission).
              </p>
            </div>
          ) : reviews.length === 0 ? (
            <div className="border border-hairline bg-paper p-8 text-center text-sm text-ink-muted">
              No items in status &ldquo;{statusFilter}&rdquo;.
            </div>
          ) : (
            <div className="grid gap-4">
              {reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="flex flex-col justify-between gap-4 border border-hairline bg-paper p-6 md:flex-row md:items-center"
                >
                  <div className="flex flex-col gap-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="border border-hairline bg-ivory px-2 py-0.5 font-mono text-[11px] uppercase text-terracotta">
                        {rev.entity_type}
                      </span>
                      <span className="border border-hairline bg-ivory px-2 py-0.5 font-mono text-[11px] uppercase text-forest">
                        {rev.origin_type}
                      </span>
                      <span className="font-mono text-[11px] uppercase text-ink-muted">
                        Status: {rev.review_status}
                      </span>
                    </div>
                    <h3 className="font-serif text-2xl font-semibold text-ink">
                      {rev.entity_label}
                    </h3>
                    <p className="font-mono text-xs text-ink-muted">
                      Submitted by {rev.submitted_by}
                      {rev.reviewer_name ? ` • Reviewed by ${rev.reviewer_name}` : ""}
                    </p>
                    {rev.review_notes ? (
                      <p className="mt-1 text-sm text-ink-muted">{rev.review_notes}</p>
                    ) : null}
                  </div>

                  {rev.review_status === "in_review" ? (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => void handleDecision(rev.id, "approved")}
                        className="inline-flex items-center gap-1.5 border border-forest bg-forest px-3.5 py-2 font-mono text-xs uppercase tracking-wider text-paper hover:bg-forest-deep"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Approve &amp; Publish
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDecision(rev.id, "changes_requested")}
                        className="inline-flex items-center gap-1.5 border border-gold bg-gold/15 px-3.5 py-2 font-mono text-xs uppercase tracking-wider text-ink hover:bg-gold/30"
                      >
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        Request Changes
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDecision(rev.id, "rejected")}
                        className="inline-flex items-center gap-1.5 border border-terracotta/40 bg-terracotta/10 px-3.5 py-2 font-mono text-xs uppercase tracking-wider text-terracotta hover:bg-terracotta hover:text-paper"
                      >
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        Reject
                      </button>
                    </div>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </section>
      ) : null}

      {/* Tab 2: Submit Monument Draft */}
      {activeTab === "monument" ? (
        <form
          onSubmit={(e) => void handleMonumentSubmit(e)}
          className="grid gap-5 border border-hairline bg-paper p-6 sm:grid-cols-2 sm:p-8"
        >
          <div className="sm:col-span-2">
            <h2 className="font-serif text-2xl font-semibold text-ink">
              Submit New Monument Draft
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              New entries enter the database with <code className="font-mono text-xs">editorial_status=&quot;draft&quot;</code>.
            </p>
          </div>

          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-mono text-xs uppercase text-ink-muted">Slug (lowercase-hyphen)</span>
            <input
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="chapora-fort"
              className="border border-hairline bg-ivory px-3 py-2"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-mono text-xs uppercase text-ink-muted">Monument Name</span>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Chapora Fort"
              className="border border-hairline bg-ivory px-3 py-2"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-mono text-xs uppercase text-ink-muted">Region / Village</span>
            <input
              required
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              placeholder="Chapora headland"
              className="border border-hairline bg-ivory px-3 py-2"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-mono text-xs uppercase text-ink-muted">Taluka</span>
            <input
              value={taluka}
              onChange={(e) => setTaluka(e.target.value)}
              className="border border-hairline bg-ivory px-3 py-2"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-mono text-xs uppercase text-ink-muted">Category</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="border border-hairline bg-ivory px-3 py-2"
            >
              <option>Fort</option>
              <option>Temple</option>
              <option>Church</option>
              <option>Mosque</option>
              <option>Archaeological Site</option>
              <option>Heritage House</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-mono text-xs uppercase text-ink-muted">Historical Period</span>
            <input
              required
              value={periodLabel}
              onChange={(e) => setPeriodLabel(e.target.value)}
              placeholder="Rebuilt 1717 CE"
              className="border border-hairline bg-ivory px-3 py-2"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-mono text-xs uppercase text-ink-muted">Materials (comma-separated)</span>
            <input
              value={materialsInput}
              onChange={(e) => setMaterialsInput(e.target.value)}
              className="border border-hairline bg-ivory px-3 py-2"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-mono text-xs uppercase text-ink-muted">Origin Type</span>
            <select
              value={originType}
              onChange={(e) => setOriginType(e.target.value)}
              className="border border-hairline bg-ivory px-3 py-2"
            >
              <option value="curated_research">curated_research</option>
              <option value="community_submission">community_submission</option>
              <option value="ai_assisted_draft">ai_assisted_draft</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-sm sm:col-span-2">
            <span className="font-mono text-xs uppercase text-ink-muted">Submitted By</span>
            <input
              required
              value={submittedBy}
              onChange={(e) => setSubmittedBy(e.target.value)}
              className="border border-hairline bg-ivory px-3 py-2"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm sm:col-span-2">
            <span className="font-mono text-xs uppercase text-ink-muted">Evidence-Based Summary</span>
            <textarea
              required
              rows={3}
              minLength={15}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Summarize only verified historical and physical facts..."
              className="border border-hairline bg-ivory px-3 py-2"
            />
          </label>

          <div className="sm:col-span-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 border border-forest bg-forest px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-paper hover:bg-forest-deep"
            >
              <FilePlus2 className="h-4 w-4" aria-hidden="true" />
              Queue Monument Draft for Review
            </button>
          </div>
        </form>
      ) : null}

      {/* Tab 3: Register Source & Claim */}
      {activeTab === "evidence" ? (
        <div className="grid gap-8 lg:grid-cols-2">
          <form
            onSubmit={(e) => void handleSourceSubmit(e)}
            className="flex flex-col gap-4 border border-hairline bg-paper p-6"
          >
            <h2 className="font-serif text-2xl font-semibold text-ink">
              Register Reference Source
            </h2>
            <input
              required
              value={sourceCode}
              onChange={(e) => setSourceCode(e.target.value)}
              placeholder="Source Code (e.g. SRC-GOA-2025)"
              className="border border-hairline bg-ivory px-3 py-2 text-sm"
            />
            <input
              required
              value={sourceTitle}
              onChange={(e) => setSourceTitle(e.target.value)}
              placeholder="Publication or Archive Title"
              className="border border-hairline bg-ivory px-3 py-2 text-sm"
            />
            <input
              required
              value={sourceAuthor}
              onChange={(e) => setSourceAuthor(e.target.value)}
              placeholder="Author or Institution"
              className="border border-hairline bg-ivory px-3 py-2 text-sm"
            />
            <input
              value={sourcePubDate}
              onChange={(e) => setSourcePubDate(e.target.value)}
              placeholder="Publication Date (optional)"
              className="border border-hairline bg-ivory px-3 py-2 text-sm"
            />
            <select
              value={sourceCategory}
              onChange={(e) => setSourceCategory(e.target.value)}
              className="border border-hairline bg-ivory px-3 py-2 text-sm"
            >
              <option value="primary_source">primary_source</option>
              <option value="archaeological_evidence">archaeological_evidence</option>
              <option value="academic_publication">academic_publication</option>
              <option value="government_documentation">government_documentation</option>
              <option value="museum_institutional">museum_institutional</option>
              <option value="oral_history">oral_history</option>
              <option value="secondary_source">secondary_source</option>
            </select>
            <button
              type="submit"
              className="border border-forest bg-forest px-4 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-paper hover:bg-forest-deep"
            >
              Register Source
            </button>
          </form>

          <form
            onSubmit={(e) => void handleClaimSubmit(e)}
            className="flex flex-col gap-4 border border-hairline bg-paper p-6"
          >
            <h2 className="font-serif text-2xl font-semibold text-ink">
              Submit Historical Claim Draft
            </h2>
            <input
              required
              value={claimId}
              onChange={(e) => setClaimId(e.target.value)}
              placeholder="Claim ID (e.g. CLM-TS-009)"
              className="border border-hairline bg-ivory px-3 py-2 text-sm"
            />
            <input
              value={claimMonumentSlug}
              onChange={(e) => setClaimMonumentSlug(e.target.value)}
              placeholder="Monument slug (optional)"
              className="border border-hairline bg-ivory px-3 py-2 text-sm"
            />
            <textarea
              required
              rows={3}
              minLength={10}
              value={claimText}
              onChange={(e) => setClaimText(e.target.value)}
              placeholder="Claim statement..."
              className="border border-hairline bg-ivory px-3 py-2 text-sm"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                value={claimEvidenceCat}
                onChange={(e) => setClaimEvidenceCat(e.target.value)}
                className="border border-hairline bg-ivory px-3 py-2 text-sm"
              >
                <option value="primary_source">primary_source</option>
                <option value="archaeological_evidence">archaeological_evidence</option>
                <option value="academic_publication">academic_publication</option>
                <option value="government_documentation">government_documentation</option>
                <option value="oral_history">oral_history</option>
              </select>
              <select
                value={claimVerification}
                onChange={(e) => setClaimVerification(e.target.value)}
                className="border border-hairline bg-ivory px-3 py-2 text-sm"
              >
                <option value="verified">verified</option>
                <option value="scholarly_interpretation">scholarly_interpretation</option>
                <option value="oral_tradition">oral_tradition</option>
                <option value="disputed">disputed</option>
                <option value="unverified">unverified</option>
                <option value="unknown_gap">unknown_gap</option>
              </select>
            </div>
            <select
              value={claimSourceCode}
              onChange={(e) => setClaimSourceCode(e.target.value)}
              className="border border-hairline bg-ivory px-3 py-2 text-sm"
            >
              {CURATED_SOURCES.map((s) => (
                <option key={s.sourceCode} value={s.sourceCode}>
                  {s.sourceCode} — {s.authorOrInstitution}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="border border-terracotta bg-terracotta px-4 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-paper hover:opacity-95"
            >
              Queue Claim Draft for Review
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
