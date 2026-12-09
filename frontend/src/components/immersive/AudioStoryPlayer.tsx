"use client";

import Link from "next/link";
import { Pause, Play, Square, Volume2 } from "lucide-react";
import { useEffect, useState } from "react";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import { AUDIO_STORY_CHAPTERS, BASELINE_MONUMENTS } from "@/lib/heritage-data";

export function AudioStoryPlayer() {
  const [activeSlug, setActiveSlug] = useState(AUDIO_STORY_CHAPTERS[0].slug);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeParagraph, setActiveParagraph] = useState(0);
  const [rate, setRate] = useState<number>(1.0);
  const [speechSupported] = useState<boolean>(
    () => typeof window !== "undefined" && "speechSynthesis" in window
  );

  const chapter =
    AUDIO_STORY_CHAPTERS.find((c) => c.slug === activeSlug) ?? AUDIO_STORY_CHAPTERS[0];

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function stopPlayback() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setActiveParagraph(0);
  }

  function speakFrom(index: number, targetChapter = chapter, targetRate = rate) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();

    if (index >= targetChapter.transcript.length) {
      setIsPlaying(false);
      setActiveParagraph(0);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(targetChapter.transcript[index]);
    utterance.rate = targetRate;
    utterance.onend = () => {
      speakFrom(index + 1, targetChapter, targetRate);
    };
    utterance.onerror = () => {
      setIsPlaying(false);
    };
    setActiveParagraph(index);
    setIsPlaying(true);
    window.speechSynthesis.speak(utterance);
  }

  function handleSelectChapter(slug: string) {
    stopPlayback();
    setActiveSlug(slug);
  }

  function handleTogglePlay() {
    if (!speechSupported) return;
    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    } else {
      speakFrom(activeParagraph, chapter, rate);
    }
  }

  return (
    <div className="grid border border-hairline bg-paper lg:grid-cols-12">
      {/* Left: Chapter Selector */}
      <aside className="flex flex-col gap-2 border-b border-hairline bg-ivory/70 p-4 lg:col-span-4 lg:border-b-0 lg:border-r">
        <span className="px-2 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-forest">
          Audio Story Chapters ({AUDIO_STORY_CHAPTERS.length})
        </span>
        {AUDIO_STORY_CHAPTERS.map((item, idx) => {
          const selected = item.slug === chapter.slug;
          return (
            <button
              key={item.slug}
              type="button"
              onClick={() => handleSelectChapter(item.slug)}
              className={`flex flex-col items-start gap-1 border p-3.5 text-left transition-colors ${
                selected
                  ? "border-forest bg-forest text-paper"
                  : "border-hairline bg-paper text-ink hover:border-forest"
              }`}
            >
              <span
                className={`font-mono text-[10px] uppercase tracking-[0.14em] ${
                  selected ? "text-gold" : "text-terracotta"
                }`}
              >
                0{idx + 1} • {item.eyebrow}
              </span>
              <span className="font-serif text-lg font-semibold leading-snug">
                {item.title}
              </span>
              <span
                className={`font-mono text-[11px] ${
                  selected ? "text-ivory/75" : "text-ink-muted"
                }`}
              >
                {item.durationLabel}
              </span>
            </button>
          );
        })}
      </aside>

      {/* Right: Player Controls & Synchronized Transcript */}
      <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-8">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-terracotta">
              {chapter.regionFocus} • {chapter.durationLabel}
            </span>
            <EvidenceBadge status={chapter.verificationStatus} />
          </div>

          <h2 className="font-serif text-3xl font-semibold text-ink">{chapter.title}</h2>
          <p className="text-sm leading-relaxed text-ink-muted">{chapter.summary}</p>

          {/* Audio Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border border-hairline bg-ivory p-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTogglePlay}
                disabled={!speechSupported}
                className="inline-flex items-center gap-2 border border-forest bg-forest px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] text-paper transition-colors hover:bg-forest-deep disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    Pause Narration
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    Play Narration
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={stopPlayback}
                disabled={!isPlaying && activeParagraph === 0}
                className="inline-flex items-center gap-1.5 border border-hairline bg-paper px-3 py-2 font-mono text-xs uppercase tracking-wider text-ink-muted hover:border-forest disabled:opacity-50"
              >
                <Square className="h-3 w-3" aria-hidden="true" />
                Stop
              </button>
            </div>

            <div className="flex items-center gap-2 font-mono text-xs">
              <Volume2 className="h-4 w-4 text-forest" aria-hidden="true" />
              <span className="text-ink-muted">Speed:</span>
              {[0.85, 1.0, 1.15].map((speed) => (
                <button
                  key={speed}
                  type="button"
                  onClick={() => {
                    setRate(speed);
                    if (isPlaying) speakFrom(activeParagraph, chapter, speed);
                  }}
                  className={`border px-2 py-1 ${
                    rate === speed
                      ? "border-forest bg-forest text-paper"
                      : "border-hairline bg-paper text-ink-muted"
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>

          {!speechSupported ? (
            <p className="font-mono text-xs text-terracotta">
              Browser speech synthesis is unavailable in this environment; full curated
              transcript is available below.
            </p>
          ) : null}

          {/* Synchronized Readable Transcript */}
          <div className="flex flex-col gap-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-forest">
              Curated Audio Transcript (Click any paragraph to listen or read)
            </span>
            {chapter.transcript.map((para, idx) => {
              const highlighted = isPlaying && activeParagraph === idx;
              return (
                <button
                  key={`${chapter.slug}-p-${idx}`}
                  type="button"
                  onClick={() => speakFrom(idx, chapter, rate)}
                  className={`border-l-2 px-4 py-3 text-left text-sm leading-relaxed transition-colors ${
                    highlighted
                      ? "border-terracotta bg-linen/80 text-ink"
                      : "border-hairline bg-ivory/50 text-ink-muted hover:border-forest hover:text-ink"
                  }`}
                >
                  {para}
                </button>
              );
            })}
          </div>
        </div>

        {/* Related Monuments & Sources */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-4">
          <div className="flex flex-wrap gap-2">
            {chapter.relatedMonumentSlugs.map((mSlug) => {
              const m = BASELINE_MONUMENTS.find((x) => x.slug === mSlug);
              if (!m) return null;
              return (
                <Link
                  key={mSlug}
                  href={`/monuments/${mSlug}`}
                  className="border border-hairline bg-ivory px-3 py-1 font-mono text-[11px] text-forest hover:border-forest"
                >
                  {m.name}
                </Link>
              );
            })}
          </div>
          <span className="font-mono text-[11px] text-ink-muted">
            Sources: {chapter.sourceCodes.join(", ")}
          </span>
        </div>
      </div>
    </div>
  );
}
