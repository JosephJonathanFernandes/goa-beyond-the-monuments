"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Send,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import {
  ApiAssistantResponse,
  ApiAssistantStatus,
  ApiGroundedStatement,
  fetchAssistantStatus,
  queryHeritageAssistant,
} from "@/lib/api";
import {
  BASELINE_MONUMENTS,
  SAMPLE_ASSISTANT_QUESTIONS,
} from "@/lib/heritage-data";
import { runOfflineCuratedRag } from "@/lib/local-rag";

interface Exchange {
  id: string;
  question: string;
  monumentName: string | null;
  response: ApiAssistantResponse;
}

function StatementGroup({
  title,
  statements,
  badgeStatus,
}: {
  title: string;
  statements: ApiGroundedStatement[];
  badgeStatus: "verified" | "scholarly_interpretation" | "oral_tradition" | "evidence_gap";
}) {
  if (statements.length === 0) return null;

  return (
    <div className="flex flex-col gap-2 border-t border-hairline pt-4">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink">
          {title}
        </span>
        <EvidenceBadge status={badgeStatus} />
      </div>
      <ul className="flex flex-col gap-2">
        {statements.map((stmt, idx) => (
          <li
            key={`${title}-${idx}`}
            className="border-l-2 border-forest/40 bg-ivory/70 px-3.5 py-2.5 text-sm leading-relaxed text-ink-muted"
          >
            <p className="text-ink">{stmt.text}</p>
            {stmt.claim_identifier || stmt.source_codes.length > 0 ? (
              <p className="mt-1 font-mono text-[11px] text-forest">
                {stmt.claim_identifier ? `${stmt.claim_identifier} • ` : ""}
                {stmt.source_codes.length > 0
                  ? `Sources: ${stmt.source_codes.join(", ")}`
                  : ""}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HeritageAssistantClient() {
  const searchParams = useSearchParams();
  const initialMonument = searchParams.get("monument");

  const [selectedSlug, setSelectedSlug] = useState<string>(() =>
    BASELINE_MONUMENTS.some((m) => m.slug === initialMonument)
      ? (initialMonument as string)
      : ""
  );
  const [question, setQuestion] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [backendStatus, setBackendStatus] = useState<ApiAssistantStatus | null>(null);
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [openChunksId, setOpenChunksId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function checkStatus() {
      try {
        const status = await fetchAssistantStatus();
        if (!cancelled) {
          setBackendStatus(status);
        }
      } catch {
        if (!cancelled) {
          setBackendStatus(null);
        }
      }
    }
    void checkStatus();
    return () => {
      cancelled = true;
    };
  }, []);

  const activeMonument = BASELINE_MONUMENTS.find((m) => m.slug === selectedSlug) ?? null;

  const contextualPrompts = activeMonument
    ? [
        `Why was ${activeMonument.name} constructed?`,
        `What changed over the centuries at ${activeMonument.name}?`,
        `What architectural influences can be identified at ${activeMonument.name}?`,
        `What do historians disagree about or still not know about ${activeMonument.name}?`,
        `What other monuments are historically connected to ${activeMonument.name}?`,
      ]
    : [...SAMPLE_ASSISTANT_QUESTIONS];

  async function askQuestion(rawQuestion: string) {
    const trimmed = rawQuestion.trim();
    if (trimmed.length < 3 || isLoading) return;

    setIsLoading(true);
    let response: ApiAssistantResponse;
    try {
      response = await queryHeritageAssistant(trimmed, selectedSlug || undefined);
    } catch {
      response = runOfflineCuratedRag(trimmed, selectedSlug || undefined);
    }

    setExchanges((prev) => [
      {
        id: `${Date.now()}-${prev.length}`,
        question: trimmed,
        monumentName: activeMonument?.name ?? null,
        response,
      },
      ...prev,
    ]);
    setQuestion("");
    setIsLoading(false);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void askQuestion(question);
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-12">
      {/* Main Query & Grounded Conversation Column */}
      <div className="flex flex-col gap-6 lg:col-span-8">
        <div className="flex flex-col gap-5 border border-hairline bg-paper p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-forest">
              <Sparkles className="h-4 w-4 text-terracotta" aria-hidden="true" />
              Citation-Bound RAG Console
            </div>

            <span
              className={`inline-flex items-center gap-2 border px-3 py-1 font-mono text-[11px] ${
                backendStatus
                  ? "border-forest/30 bg-forest/10 text-forest"
                  : "border-gold/40 bg-gold/15 text-ink"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  backendStatus ? "bg-forest" : "bg-gold"
                }`}
              />
              {backendStatus
                ? `Live FastAPI RAG (${backendStatus.indexed_chunks} chunks • ${backendStatus.provider})`
                : "Offline Curated Index (Strict Grounding Active)"}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-12">
            <label className="flex flex-col gap-1.5 sm:col-span-5">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                Monument Context
              </span>
              <select
                value={selectedSlug}
                onChange={(e) => setSelectedSlug(e.target.value)}
                className="border border-hairline bg-ivory px-3 py-2.5 text-sm text-ink"
              >
                <option value="">All of Goa Heritage Corpus</option>
                {BASELINE_MONUMENTS.map((m) => (
                  <option key={m.slug} value={m.slug}>
                    {m.name}
                  </option>
                ))}
              </select>
            </label>

            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-1.5 sm:col-span-7"
            >
              <label
                htmlFor="heritage-assistant-input"
                className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted"
              >
                Ask an Evidence-Based Question
              </label>
              <div className="flex gap-2">
                <input
                  id="heritage-assistant-input"
                  type="text"
                  minLength={3}
                  required
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ask about origins, materials, debates, or gaps..."
                  className="flex-1 border border-hairline bg-ivory px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted"
                />
                <button
                  type="submit"
                  disabled={isLoading || question.trim().length < 3}
                  className="inline-flex items-center gap-1.5 border border-forest bg-forest px-4 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-paper transition-colors hover:bg-forest-deep disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  Ask
                </button>
              </div>
            </form>
          </div>

          {/* Quick Inquiry Prompts */}
          <div className="flex flex-col gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
              {activeMonument
                ? `Contextual Inquiries for ${activeMonument.name}`
                : "Sample Research Questions"}
            </span>
            <div className="flex flex-wrap gap-2">
              {contextualPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void askQuestion(prompt)}
                  className="border border-hairline bg-ivory px-3 py-1.5 text-left text-xs text-ink transition-colors hover:border-forest hover:bg-linen/70"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Exchanges */}
        {exchanges.length === 0 ? (
          <div className="border border-hairline bg-paper p-8 text-center">
            <p className="font-serif text-2xl text-ink">
              Select a prompt above or enter your own question.
            </p>
            <p className="mt-2 text-sm text-ink-muted">
              Answers cite approved database records only—and refuse to speculate on
              unverified topics or unpublished drafts.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {exchanges.map((ex) => {
              const isRefusal = ex.response.status === "insufficient_evidence";
              const chunksOpen = openChunksId === ex.id;

              return (
                <article
                  key={ex.id}
                  className="flex flex-col gap-4 border border-hairline bg-paper p-6 sm:p-7"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
                    <span className="font-mono text-xs text-terracotta">
                      {ex.monumentName ? `Context: ${ex.monumentName}` : "Corpus: All of Goa"}
                    </span>
                    <EvidenceBadge
                      status={isRefusal ? "evidence_gap" : "verified"}
                      customLabel={
                        isRefusal ? "Insufficient Evidence — Refusal" : "Evidence-Grounded Answer"
                      }
                    />
                  </div>

                  <h2 className="font-serif text-2xl font-semibold text-ink">
                    &ldquo;{ex.question}&rdquo;
                  </h2>

                  {isRefusal ? (
                    <div className="flex items-start gap-3 border border-terracotta/30 bg-terracotta/8 p-4 text-sm text-ink">
                      <ShieldAlert
                        className="mt-0.5 h-5 w-5 shrink-0 text-terracotta"
                        aria-hidden="true"
                      />
                      <p className="leading-relaxed">{ex.response.answer}</p>
                    </div>
                  ) : (
                    <p className="text-base leading-relaxed text-ink">{ex.response.answer}</p>
                  )}

                  <StatementGroup
                    title="Established Facts"
                    statements={ex.response.established_facts}
                    badgeStatus="verified"
                  />
                  <StatementGroup
                    title="Scholarly Interpretations"
                    statements={ex.response.scholarly_interpretations}
                    badgeStatus="scholarly_interpretation"
                  />
                  <StatementGroup
                    title="Oral Traditions"
                    statements={ex.response.oral_traditions}
                    badgeStatus="oral_tradition"
                  />
                  <StatementGroup
                    title="Documented Knowledge Gaps"
                    statements={ex.response.knowledge_gaps}
                    badgeStatus="evidence_gap"
                  />

                  {/* Citations */}
                  {ex.response.citations.length > 0 ? (
                    <div className="border-t border-hairline pt-4">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-forest">
                          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                          Cited Sources ({ex.response.citations.length})
                        </span>
                        <Link
                          href="/sources"
                          className="font-mono text-[11px] text-terracotta hover:underline"
                        >
                          Open Sources Registry
                        </Link>
                      </div>
                      <ul className="grid gap-2 sm:grid-cols-2">
                        {ex.response.citations.map((src) => (
                          <li
                            key={src.source_code}
                            className="border border-hairline bg-ivory p-3 text-xs"
                          >
                            <span className="font-mono text-[11px] font-semibold text-terracotta">
                              {src.source_code}
                            </span>
                            <p className="mt-0.5 font-semibold text-ink">{src.title}</p>
                            <p className="text-ink-muted">
                              {src.author_or_institution}
                              {src.publication_date ? ` (${src.publication_date})` : ""}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {/* Retrieved Chunks Transparency Toggle */}
                  {ex.response.retrieved_chunks.length > 0 ? (
                    <div className="border-t border-hairline pt-3">
                      <button
                        type="button"
                        onClick={() => setOpenChunksId(chunksOpen ? null : ex.id)}
                        className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted hover:text-forest"
                      >
                        {chunksOpen ? (
                          <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        Inspect Retrieved Passages ({ex.response.retrieved_chunks.length})
                      </button>

                      {chunksOpen ? (
                        <div className="mt-3 grid gap-2">
                          {ex.response.retrieved_chunks.map((chunk) => (
                            <div
                              key={chunk.chunk_id}
                              className="border border-hairline bg-ivory/60 p-3 text-xs"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase text-forest">
                                <span>
                                  {chunk.chunk_id} • {chunk.chunk_type}
                                </span>
                                <span>Score: {chunk.score.toFixed(3)}</span>
                              </div>
                              <p className="mt-1 font-semibold text-ink">{chunk.title}</p>
                              <p className="mt-0.5 text-ink-muted">{chunk.excerpt}</p>
                            </div>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ) : null}

                  <p className="border-t border-hairline pt-3 font-mono text-[11px] text-ink-muted">
                    {ex.response.uncertainty_note} • Provider: {ex.response.provider}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Right Rail: Assistant Guarantees */}
      <aside className="flex flex-col gap-5 border border-hairline bg-forest p-6 text-ivory lg:col-span-4">
        <h2 className="font-serif text-2xl font-semibold text-paper">
          Assistant Guarantees
        </h2>
        <ul className="flex flex-col gap-3 text-sm leading-relaxed text-ivory/85">
          <li className="border-b border-paper/15 pb-3">
            <strong className="font-mono text-xs uppercase tracking-wider text-gold">
              01. Approved Corpus Only
            </strong>
            <p className="mt-1">
              Retrieves strictly from human-approved records; unpublished drafts and pending
              submissions never enter the index.
            </p>
          </li>
          <li className="border-b border-paper/15 pb-3">
            <strong className="font-mono text-xs uppercase tracking-wider text-gold">
              02. Fact vs. Interpretation
            </strong>
            <p className="mt-1">
              Responses separate established baseline facts from scholarly interpretations,
              oral traditions, and open research gaps.
            </p>
          </li>
          <li>
            <strong className="font-mono text-xs uppercase tracking-wider text-gold">
              03. Honest Refusal
            </strong>
            <p className="mt-1">
              Out-of-scope or unverified queries receive an explicit insufficient-evidence
              refusal instead of fabricated references.
            </p>
          </li>
        </ul>
        <Link
          href="/sources"
          className="mt-2 border border-gold/50 px-4 py-2.5 text-center font-mono text-xs uppercase tracking-[0.14em] text-gold transition-colors hover:bg-gold hover:text-forest-deep"
        >
          View Evidence Standards
        </Link>
      </aside>
    </div>
  );
}
