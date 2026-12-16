import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

export const OG_ALT =
  "GOA: BEYOND THE MONUMENTS — an evidence-based digital heritage atlas.";

interface OgOptions {
  kicker?: string;
  titleTop?: string;
  titleBottom?: string;
  titleSize?: number;
  subtitle?: string;
  footerLeft?: string;
  footerRight?: string;
}

/**
 * Shared social card renderer for the Open Graph and Twitter image routes.
 * Kept dependency-free so it works in the Node image runtime.
 */
export function renderOgImage({
  kicker = "Digital Heritage Atlas · Goa, India",
  titleTop = "BEYOND THE",
  titleBottom = "MONUMENTS",
  titleSize = 118,
  subtitle = "Every monument has more than one story. Monuments, eras, sources — and the gaps between them.",
  footerLeft = "Evidence before eloquence",
  footerRight = "Vol. I",
}: OgOptions = {}) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0a1f17",
          color: "#f7f1e4",
          padding: "72px 80px",
          position: "relative",
        }}
      >
        {/* gold rule inset */}
        <div
          style={{
            position: "absolute",
            inset: "28px",
            border: "1px solid rgba(195,154,84,0.55)",
            borderRadius: 6,
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: "-120px",
            top: "-120px",
            width: "420px",
            height: "420px",
            borderRadius: "999px",
            background: "rgba(195,154,84,0.14)",
            display: "flex",
          }}
        />

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              fontSize: 22,
              letterSpacing: 6,
              textTransform: "uppercase",
              color: "#c39a54",
            }}
          >
            <span
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 54,
                height: 54,
                border: "1px solid rgba(195,154,84,0.6)",
                fontSize: 30,
                fontFamily: "serif",
                fontStyle: "italic",
                color: "#f7f1e4",
              }}
            >
              G
            </span>
            {kicker}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: titleSize,
              lineHeight: 0.96,
              letterSpacing: -2,
              color: "#f7f1e4",
            }}
          >
            <span style={{ fontWeight: 700 }}>{titleTop}</span>
            {titleBottom ? (
              <span style={{ fontWeight: 700, color: "#d9b979" }}>
                {titleBottom}
              </span>
            ) : null}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 30,
              color: "rgba(247,241,228,0.72)",
              maxWidth: 900,
              lineHeight: 1.35,
            }}
          >
            {subtitle}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 20,
            letterSpacing: 4,
            textTransform: "uppercase",
            color: "#c39a54",
          }}
        >
          <span>{footerLeft}</span>
          <span>{footerRight}</span>
        </div>
      </div>
    ),
    { ...OG_SIZE }
  );
}
