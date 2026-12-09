import type {
  ApiAssistantResponse,
  ApiGroundedStatement,
  ApiSourceReference,
} from "@/lib/api";
import {
  BASELINE_MONUMENTS,
  CURATED_CLAIMS,
  CURATED_PERSPECTIVES,
  CURATED_SOURCES,
  MONUMENT_RELATIONS_GRAPH,
} from "@/lib/heritage-data";

interface LocalChunk {
  chunkId: string;
  chunkType: string;
  title: string;
  content: string;
  monumentSlug: string | null;
  claimIdentifier: string | null;
  epistemicStatus: string;
  sourceRefs: ApiSourceReference[];
}

const MIN_RELEVANCE = 0.14;

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "by",
  "did",
  "do",
  "does",
  "for",
  "from",
  "how",
  "in",
  "into",
  "is",
  "it",
  "of",
  "on",
  "or",
  "still",
  "that",
  "the",
  "their",
  "there",
  "these",
  "this",
  "to",
  "was",
  "were",
  "what",
  "when",
  "where",
  "which",
  "who",
  "why",
  "with",
  "about",
  "over",
  "tell",
  "me",
  "can",
  "identified",
]);

const SYNONYMS: Record<string, string[]> = {
  water: ["spring", "cistern", "aguada", "tank", "reservoir", "hydraulic"],
  spring: ["water", "cistern", "aguada", "reservoir"],
  cistern: ["water", "spring", "aguada", "reservoir"],
  stone: ["basalt", "laterite", "masonry", "schist", "brick"],
  basalt: ["stone", "masonry", "schist", "temple", "tambdi"],
  laterite: ["stone", "masonry", "plaster", "petroglyph"],
  architecture: ["architectural", "style", "masonry", "facade", "shikhara", "bastion"],
  architectural: ["architecture", "style", "masonry", "facade", "shikhara", "bastion"],
  influences: ["style", "architectural", "mannerist", "kadamba", "yadava", "bijapur"],
  disagree: ["debate", "debated", "competing", "interpretation", "unresolved", "unknown"],
  know: ["unresolved", "unknown", "gap", "debated", "chronology"],
  unknown: ["unresolved", "gap", "debated", "chronology"],
  connected: ["relation", "corridor", "pair", "precinct", "adjacent", "linked"],
  related: ["relation", "corridor", "pair", "precinct", "connected"],
  changed: ["transformation", "plaster", "collapsed", "restoration", "conservation", "1776"],
  centuries: ["period", "century", "era", "timeline", "transformation", "conservation"],
  constructed: ["built", "construction", "completed", "begun", "erected", "patronage"],
  built: ["constructed", "construction", "completed", "begun", "erected"],
};

function toSourceRef(sourceCode: string, relation = "supports"): ApiSourceReference | null {
  const src = CURATED_SOURCES.find((s) => s.sourceCode === sourceCode);
  if (!src) return null;
  return {
    source_code: src.sourceCode,
    title: src.title,
    author_or_institution: src.authorOrInstitution,
    publication_date: src.publicationDate,
    source_category: src.sourceCategory,
    url_or_archive_ref: src.urlOrArchiveRef,
    page_reference: null,
    relation,
  };
}

function buildLocalCorpus(): LocalChunk[] {
  const chunks: LocalChunk[] = [];
  const monumentRefs = new Map<string, ApiSourceReference[]>();

  for (const m of BASELINE_MONUMENTS) {
    const seen = new Set<string>();
    const refs: ApiSourceReference[] = [];
    for (const c of m.claims) {
      for (const code of c.sourceCodes) {
        if (!seen.has(code)) {
          const ref = toSourceRef(code);
          if (ref) {
            seen.add(code);
            refs.push(ref);
          }
        }
      }
    }
    monumentRefs.set(m.slug, refs);

    chunks.push({
      chunkId: `MON-${m.slug}`,
      chunkType: "monument_overview",
      title: `${m.name} — Overview & Context`,
      content: `${m.name} (${m.category}, ${m.region}, ${m.periodLabel}). ${m.summary} ${m.historicalContext} ${m.historicalTransformations}`,
      monumentSlug: m.slug,
      claimIdentifier: null,
      epistemicStatus: m.verificationStatus,
      sourceRefs: refs,
    });

    chunks.push({
      chunkId: `MON-GAP-${m.slug}`,
      chunkType: "knowledge_gap",
      title: `${m.name} — Known Research Gap`,
      content: `${m.name}: ${m.knownResearchGaps}`,
      monumentSlug: m.slug,
      claimIdentifier: null,
      epistemicStatus: "unknown_gap",
      sourceRefs: refs,
    });

    m.architecturalElements.forEach((el, idx) => {
      chunks.push({
        chunkId: `ARCH-${m.slug}-${idx + 1}`,
        chunkType: "architecture",
        title: `${m.name} — ${el.elementName}`,
        content: `Architectural element of ${m.name} (${m.architecturalStyle}): ${el.elementName} (${el.style}). Materials: ${el.materials.join(", ")}. ${el.description}`,
        monumentSlug: m.slug,
        claimIdentifier: null,
        epistemicStatus: "verified",
        sourceRefs: refs,
      });
    });
  }

  for (const clm of CURATED_CLAIMS) {
    const refs = clm.sourceLinks
      .map((l) => toSourceRef(l.sourceCode, l.relation))
      .filter((r): r is ApiSourceReference => r !== null);
    const m = clm.monumentSlug
      ? BASELINE_MONUMENTS.find((x) => x.slug === clm.monumentSlug)
      : undefined;
    chunks.push({
      chunkId: `CLM-${clm.claimIdentifier}`,
      chunkType: "claim",
      title: `${clm.claimIdentifier} (${m ? m.name : "Goa Heritage"})`,
      content: `${m ? m.name + ": " : ""}${clm.claimText} ${clm.epistemicNote}`,
      monumentSlug: clm.monumentSlug ?? null,
      claimIdentifier: clm.claimIdentifier,
      epistemicStatus: clm.verificationStatus,
      sourceRefs: refs,
    });
  }

  for (const p of CURATED_PERSPECTIVES) {
    chunks.push({
      chunkId: `PERSP-${p.slug}`,
      chunkType: "perspective",
      title: `Perspective: ${p.title}`,
      content: `${p.title}. ${p.subjectSummary} Established facts: ${p.establishedFacts} Open questions: ${p.openQuestions}`,
      monumentSlug: null,
      claimIdentifier: null,
      epistemicStatus: "scholarly_interpretation",
      sourceRefs: [],
    });
  }

  MONUMENT_RELATIONS_GRAPH.forEach((rel, idx) => {
    const src = BASELINE_MONUMENTS.find((m) => m.slug === rel.sourceSlug);
    const tgt = BASELINE_MONUMENTS.find((m) => m.slug === rel.targetSlug);
    if (!src || !tgt) return;
    chunks.push({
      chunkId: `REL-${idx + 1}-${src.slug}`,
      chunkType: "relationship",
      title: `Connection: ${src.name} ↔ ${tgt.name}`,
      content: `Historical relationship (${rel.relationshipType}) between ${src.name} and ${tgt.name}: ${rel.description}`,
      monumentSlug: src.slug,
      claimIdentifier: rel.evidenceClaimIdentifier ?? null,
      epistemicStatus: "verified",
      sourceRefs: monumentRefs.get(src.slug) ?? [],
    });
  });

  return chunks;
}

function tokenize(text: string, expand = false): string[] {
  const words = text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  const out: string[] = [];
  for (const w of words) {
    if (STOP_WORDS.has(w) || w.length <= 1) continue;
    out.push(`w:${w}`);
    if (w.length >= 4) {
      for (let i = 0; i <= w.length - 3; i++) {
        out.push(`g:${w.slice(i, i + 3)}`);
      }
    }
    if (expand && SYNONYMS[w]) {
      for (const syn of SYNONYMS[w]) {
        out.push(`w:${syn}`);
      }
    }
  }
  return out;
}

export function runOfflineCuratedRag(
  question: string,
  monumentSlug?: string,
  topK = 6
): ApiAssistantResponse {
  const corpus = buildLocalCorpus();
  const docTokens = corpus.map((c) => tokenize(`${c.title} ${c.content}`));
  const df = new Map<string, number>();
  for (const toks of docTokens) {
    for (const t of new Set(toks)) {
      df.set(t, (df.get(t) ?? 0) + 1);
    }
  }

  const nDocs = corpus.length;
  const idf = new Map<string, number>();
  for (const [tok, freq] of df.entries()) {
    idf.set(tok, Math.log((nDocs + 1) / (freq + 1)) + 1.0);
  }

  function vectorize(toks: string[]): { vec: Map<string, number>; norm: number } {
    const tf = new Map<string, number>();
    for (const t of toks) tf.set(t, (tf.get(t) ?? 0) + 1);
    const vec = new Map<string, number>();
    let sq = 0;
    for (const [t, count] of tf.entries()) {
      let w = (1 + Math.log(count)) * (idf.get(t) ?? 1.0);
      if (t.startsWith("w:")) w *= 1.8;
      vec.set(t, w);
      sq += w * w;
    }
    return { vec, norm: sq > 0 ? Math.sqrt(sq) : 1 };
  }

  const qToks = tokenize(question, true);
  const { vec: qVec, norm: qNorm } = vectorize(qToks);

  const scored: { chunk: LocalChunk; score: number }[] = [];
  if (qVec.size > 0) {
    corpus.forEach((chunk, idx) => {
      const { vec: dVec, norm: dNorm } = vectorize(docTokens[idx]);
      let dot = 0;
      for (const [t, v] of qVec.entries()) {
        dot += v * (dVec.get(t) ?? 0);
      }
      const base = dot / (qNorm * dNorm);
      let finalScore = base;
      if (monumentSlug && chunk.monumentSlug === monumentSlug && base >= 0.04) {
        finalScore += 0.14;
      } else if (monumentSlug && chunk.monumentSlug === monumentSlug) {
        const hasIntent = qToks.some(
          (tok) => tok.startsWith("w:") && Boolean(SYNONYMS[tok.slice(2)])
        );
        if (hasIntent) finalScore += 0.16;
      }
      if (finalScore >= MIN_RELEVANCE) {
        scored.push({ chunk, score: Math.round(Math.min(finalScore, 1) * 10000) / 10000 });
      }
    });
  }

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, topK);

  if (top.length === 0) {
    return {
      status: "insufficient_evidence",
      provider: "offline_curated_index",
      answer:
        "Insufficient verified evidence in the curated Goa heritage knowledge base to answer this question reliably. This assistant refuses to speculate from unsupported general memory.",
      established_facts: [],
      scholarly_interpretations: [],
      oral_traditions: [],
      knowledge_gaps: [],
      citations: [],
      retrieved_chunks: [],
      uncertainty_note: `No approved record met the relevance threshold for: '${question}'.`,
    };
  }

  const established: ApiGroundedStatement[] = [];
  const interpretations: ApiGroundedStatement[] = [];
  const oral: ApiGroundedStatement[] = [];
  const gaps: ApiGroundedStatement[] = [];
  const citations: ApiSourceReference[] = [];
  const seenTexts = new Set<string>();
  const seenSources = new Set<string>();

  for (const { chunk } of top) {
    for (const ref of chunk.sourceRefs) {
      if (!seenSources.has(ref.source_code)) {
        seenSources.add(ref.source_code);
        citations.push(ref);
      }
    }
    if (seenTexts.has(chunk.content)) continue;
    seenTexts.add(chunk.content);
    const stmt: ApiGroundedStatement = {
      text: chunk.content,
      epistemic_status: chunk.epistemicStatus,
      claim_identifier: chunk.claimIdentifier,
      monument_slug: chunk.monumentSlug,
      source_codes: chunk.sourceRefs.map((r) => r.source_code),
    };
    if (
      chunk.epistemicStatus === "unknown_gap" ||
      chunk.epistemicStatus === "evidence_gap" ||
      chunk.chunkType === "knowledge_gap"
    ) {
      gaps.push(stmt);
    } else if (chunk.epistemicStatus === "oral_tradition") {
      oral.push(stmt);
    } else if (chunk.epistemicStatus === "scholarly_interpretation") {
      interpretations.push(stmt);
    } else {
      established.push(stmt);
    }
  }

  const summary = [...established, ...interpretations, ...oral, ...gaps]
    .slice(0, 3)
    .map((s) =>
      `${s.text} ${
        s.claim_identifier
          ? `[${s.claim_identifier}]`
          : s.source_codes.length > 0
            ? `[${s.source_codes.slice(0, 2).join(", ")}]`
            : ""
      }`.trim()
    )
    .join(" ");

  return {
    status: "answered_with_evidence",
    provider: "offline_curated_index",
    answer: summary,
    established_facts: established,
    scholarly_interpretations: interpretations,
    oral_traditions: oral,
    knowledge_gaps: gaps,
    citations,
    retrieved_chunks: top.map(({ chunk, score }) => ({
      chunk_id: chunk.chunkId,
      chunk_type: chunk.chunkType,
      title: chunk.title,
      excerpt:
        chunk.content.length > 220 ? `${chunk.content.slice(0, 220)}...` : chunk.content,
      monument_slug: chunk.monumentSlug,
      epistemic_status: chunk.epistemicStatus,
      score,
    })),
    uncertainty_note:
      gaps.length > 0
        ? "Synthesized from approved curated records; explicit research gaps are surfaced separately below."
        : "All statements are bounded strictly to curated heritage records and attached citations.",
  };
}
