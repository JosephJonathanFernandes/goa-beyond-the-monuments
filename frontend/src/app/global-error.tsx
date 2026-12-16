"use client";

import { useEffect } from "react";

/**
 * Last-resort boundary when the root layout itself fails to render. It must
 * supply its own <html> and <body>. Styles are inlined so the page still reads
 * as part of the archive even when the global stylesheet did not load.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#05120c",
          color: "#f7f1e4",
          fontFamily:
            "Georgia, 'Times New Roman', serif",
          padding: "2rem",
        }}
      >
        <div style={{ maxWidth: "40rem" }}>
          <p
            style={{
              margin: 0,
              color: "#c39a54",
              fontFamily: "'Courier New', monospace",
              fontSize: "0.7rem",
              letterSpacing: "0.22em",
              textTransform: "uppercase",
            }}
          >
            Critical failure · The atlas is offline
          </p>
          <h1
            style={{
              marginTop: "1.25rem",
              fontSize: "clamp(2rem, 6vw, 3.4rem)",
              lineHeight: 1,
              fontWeight: 600,
            }}
          >
            The archive could not be opened.
          </h1>
          <p
            style={{
              marginTop: "1rem",
              color: "rgba(247,241,228,0.7)",
              fontSize: "1rem",
              lineHeight: 1.6,
            }}
          >
            A fault occurred before any record could be read. Nothing has been
            fabricated to fill the gap. Reload to try again.
          </p>
          {error.digest ? (
            <p
              style={{
                marginTop: "0.75rem",
                color: "rgba(247,241,228,0.4)",
                fontFamily: "'Courier New', monospace",
                fontSize: "0.7rem",
                letterSpacing: "0.14em",
                textTransform: "uppercase",
              }}
            >
              Reference: {error.digest}
            </p>
          ) : null}
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: "1.75rem",
              cursor: "pointer",
              background: "#d9b979",
              color: "#05120c",
              border: "none",
              padding: "0.85rem 1.5rem",
              fontFamily: "'Courier New', monospace",
              fontSize: "0.72rem",
              letterSpacing: "0.14em",
              textTransform: "uppercase",
            }}
          >
            Reload the atlas
          </button>
        </div>
      </body>
    </html>
  );
}
