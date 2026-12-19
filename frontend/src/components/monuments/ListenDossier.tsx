"use client";

import { Headphones, Pause, Play, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface ListenDossierProps {
  /** Spoken title, e.g. the monument name. */
  title: string;
  /** Plain paragraphs to read aloud, in order. */
  paragraphs: string[];
  tone?: "dark" | "light";
}

type ListenState = "idle" | "playing" | "paused" | "unsupported";

/**
 * Reads a dossier aloud with the device's own speech synthesis.
 * No audio is generated, uploaded, or stored; voices vary by device.
 */
export function ListenDossier({ title, paragraphs, tone = "dark" }: ListenDossierProps) {
  const [state, setState] = useState<ListenState>("idle");
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Stop narration when leaving the page.
  useEffect(() => {
    return () => {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function start() {
    if (!("speechSynthesis" in window)) {
      setState("unsupported");
      return;
    }
    window.speechSynthesis.cancel();
    const text = [title, ...paragraphs].join("\n\n");
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    utterance.onend = () => setState("idle");
    utterance.onerror = () => setState("idle");
    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setState("playing");
  }

  function pause() {
    window.speechSynthesis.pause();
    setState("paused");
  }

  function resume() {
    window.speechSynthesis.resume();
    setState("playing");
  }

  function stop() {
    window.speechSynthesis.cancel();
    setState("idle");
  }

  const base =
    tone === "dark"
      ? "inline-flex items-center gap-1.5 border border-paper/25 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-shell/75 transition-colors hover:border-gold hover:text-gold"
      : "inline-flex items-center gap-1.5 border border-hairline bg-ivory px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-forest transition-colors hover:border-forest";

  return (
    <span className="inline-flex items-center gap-2 print:hidden">
      {state === "playing" ? (
        <button type="button" onClick={pause} aria-label="Pause narration" className={base}>
          <Pause className="h-3.5 w-3.5" aria-hidden="true" />
          Pause
        </button>
      ) : state === "paused" ? (
        <>
          <button type="button" onClick={resume} aria-label="Resume narration" className={base}>
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            Resume
          </button>
          <button type="button" onClick={stop} aria-label="Stop narration" className={base}>
            <Square className="h-3.5 w-3.5" aria-hidden="true" />
            Stop
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={start}
          aria-label={`Listen to ${title}`}
          aria-live="polite"
          className={base}
        >
          <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
          Listen
        </button>
      )}
      {state === "unsupported" ? (
        <span role="status" className={`font-mono text-[10px] ${tone === "dark" ? "text-shell/60" : "text-ink-muted"}`}>
          Speech not available on this device
        </span>
      ) : null}
    </span>
  );
}
