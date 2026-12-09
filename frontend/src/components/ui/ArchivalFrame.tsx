interface ArchivalFrameProps {
  plateNumber: string;
  title: string;
  caption: string;
  coordinates?: string;
  variant?: "temple" | "basilica" | "fort" | "excavation";
  dark?: boolean;
}

export function ArchivalFrame({
  plateNumber,
  title,
  caption,
  coordinates,
  variant = "basilica",
  dark = false,
}: ArchivalFrameProps) {
  return (
    <figure
      className={`flex flex-col border ${
        dark
          ? "border-paper/20 bg-forest-deep/70 text-paper"
          : "border-hairline bg-paper text-ink"
      }`}
    >
      <div
        className={`flex items-center justify-between border-b px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] ${
          dark ? "border-paper/15 text-gold" : "border-hairline text-ink-muted"
        }`}
      >
        <span>{plateNumber}</span>
        <span>Placeholder • Attribution Pending</span>
      </div>

      {/* Architectural schematic placeholder: never uses fabricated archival photography */}
      <div
        className={`relative flex aspect-[4/3] w-full flex-col items-center justify-center overflow-hidden p-6 ${
          dark ? "bg-forest-deep" : "bg-linen/60"
        }`}
        role="img"
        aria-label={`${title} — ${caption}`}
      >
        <svg
          viewBox="0 0 320 200"
          className={`h-full w-full max-w-[260px] ${
            dark ? "text-gold/45" : "text-forest/35"
          }`}
          fill="none"
          aria-hidden="true"
        >
          {/* Architectural survey grid */}
          <path
            d="M20 175 H300 M40 25 V175 M280 25 V175 M20 40 H300"
            stroke="currentColor"
            strokeWidth="0.6"
            strokeDasharray="3 4"
          />
          {variant === "temple" && (
            <g stroke="currentColor" strokeWidth="1.2">
              <rect x="85" y="138" width="150" height="22" />
              <rect x="102" y="110" width="116" height="28" />
              <path d="M115 110 L132 76 H188 L205 110" />
              <path d="M138 76 L160 44 L182 76" />
              <rect x="148" y="116" width="24" height="44" />
            </g>
          )}
          {variant === "basilica" && (
            <g stroke="currentColor" strokeWidth="1.2">
              <rect x="80" y="65" width="160" height="100" />
              <path d="M120 65 C120 35, 200 35, 200 65" />
              <path d="M100 165 V125 C100 112, 120 112, 120 125 V165" />
              <path d="M148 165 V118 C148 102, 172 102, 172 118 V165" />
              <path d="M200 165 V125 C200 112, 220 112, 220 125 V165" />
              <circle cx="160" cy="84" r="10" />
            </g>
          )}
          {variant === "fort" && (
            <g stroke="currentColor" strokeWidth="1.2">
              <path d="M55 160 L75 112 H115 L125 95 H195 L205 112 H245 L265 160 Z" />
              <rect x="148" y="55" width="24" height="40" />
              <path d="M144 55 H176 L160 40 Z" />
              <path d="M40 168 Q100 160 160 168 T280 168" strokeDasharray="4 3" />
            </g>
          )}
          {variant === "excavation" && (
            <g stroke="currentColor" strokeWidth="1.2">
              <rect x="70" y="75" width="180" height="75" />
              <path d="M70 105 H250 M70 130 H250" strokeDasharray="5 3" />
              <path d="M130 75 V150 M190 75 V150" strokeDasharray="2 3" />
              <rect x="92" y="114" width="28" height="14" />
              <rect x="150" y="132" width="32" height="14" />
            </g>
          )}
        </svg>

        <div
          className={`mt-2 max-w-xs border px-3 py-1.5 text-center font-mono text-[10px] uppercase tracking-[0.12em] ${
            dark
              ? "border-paper/20 bg-forest/80 text-ivory/80"
              : "border-hairline bg-paper/90 text-ink-muted"
          }`}
        >
          Authentic archival photography queued for Phase 2 licensing verification
        </div>
      </div>

      <figcaption className="flex flex-col gap-1.5 border-t border-inherit p-4">
        <span className="font-serif text-lg font-semibold leading-snug">{title}</span>
        <span
          className={`text-xs leading-relaxed ${
            dark ? "text-ivory/75" : "text-ink-muted"
          }`}
        >
          {caption}
        </span>
        {coordinates ? (
          <span
            className={`pt-1 font-mono text-[11px] ${
              dark ? "text-gold/90" : "text-forest"
            }`}
          >
            {coordinates}
          </span>
        ) : null}
      </figcaption>
    </figure>
  );
}
