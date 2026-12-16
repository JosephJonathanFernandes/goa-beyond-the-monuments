interface ArchivalFrameProps {
  plateNumber: string;
  title: string;
  caption: string;
  coordinates?: string;
  variant?: "temple" | "basilica" | "fort" | "excavation";
  dark?: boolean;
}

function PlateDrawing({ variant }: { variant: NonNullable<ArchivalFrameProps["variant"]> }) {
  return (
    <svg
      viewBox="0 0 400 300"
      className="h-full w-full"
      fill="none"
      aria-hidden="true"
    >
      {/* Survey construction grid */}
      <g stroke="currentColor" strokeWidth="0.5" opacity="0.28">
        <path d="M20 30 H380 M20 270 H380 M40 20 V280 M360 20 V280" strokeDasharray="2 5" />
        <path d="M20 150 H380" strokeDasharray="2 5" />
      </g>

      {/* Registration crosses */}
      <g stroke="currentColor" strokeWidth="0.9" opacity="0.55">
        <path d="M34 34 h14 M41 27 v14" />
        <path d="M352 34 h14 M359 27 v14" />
        <path d="M34 252 h14 M41 245 v14" />
        <path d="M352 252 h14 M359 245 v14" />
      </g>

      {variant === "temple" && (
        <g stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round">
          {/* Ground + steps */}
          <path d="M96 252 H304" strokeWidth="1.6" />
          <path d="M112 252 V242 H288 V252" />
          <path d="M128 242 V233 H272 V242" />
          <path d="M140 233 V225 H260 V233" />
          {/* Mandapa */}
          <rect x="148" y="168" width="104" height="57" />
          <path d="M148 168 H252" strokeWidth="2" />
          <path d="M156 168 V225 M188 168 V225 M212 168 V225 M244 168 V225" />
          {/* Pillar capitals */}
          {[156, 188, 212, 244].map((x) => (
            <g key={x}>
              <path d={`M${x - 3} 177 H${x + 3}`} />
              <path d={`M${x - 3} 216 H${x + 3}`} />
              <circle cx={x} cy="196" r="3" />
            </g>
          ))}
          {/* Sanctum + tiered shikhara */}
          <rect x="176" y="120" width="48" height="48" />
          <path d="M176 120 H224" strokeWidth="2" />
          <path d="M180 120 L186 104 H214 L220 120" />
          <path d="M188 104 L193 90 H207 L212 104" />
          <path d="M195 90 L200 74 L205 90" />
          <path d="M200 74 V62" strokeWidth="1.6" />
          <circle cx="200" cy="58" r="3.5" />
          {/* Door + carvings */}
          <path d="M192 168 V150 C192 143 208 143 208 150 V168" />
          <path d="M188 132 H212" opacity="0.5" />
          <circle cx="200" cy="126" r="2.5" opacity="0.6" />
          {/* Side shrines */}
          <path d="M130 225 V200 H166 V225" opacity="0.6" />
          <path d="M234 225 V200 H270 V225" opacity="0.6" />
        </g>
      )}

      {variant === "basilica" && (
        <g stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round">
          <path d="M84 252 H316" strokeWidth="1.6" />
          <path d="M100 252 V240 H300 V252" />
          {/* Towers */}
          <rect x="104" y="118" width="42" height="122" />
          <rect x="254" y="118" width="42" height="122" />
          <path d="M104 118 L125 92 L146 118" />
          <path d="M254 118 L275 92 L296 118" />
          <path d="M125 92 V74 M275 92 V74" />
          <path d="M120 74 H130 M270 74 H280" />
          {/* Tower stages, niches, bells */}
          <path d="M104 152 H146 M104 190 H146 M254 152 H296 M254 190 H296" opacity="0.6" />
          <path d="M118 152 V142 C118 136 132 136 132 142 V152" opacity="0.7" />
          <path d="M268 152 V142 C268 136 282 136 282 142 V152" opacity="0.7" />
          <circle cx="125" cy="210" r="6" opacity="0.55" />
          <circle cx="275" cy="210" r="6" opacity="0.55" />
          {/* Central nave + pediment */}
          <rect x="156" y="150" width="88" height="90" />
          <path d="M148 150 L200 112 L252 150" />
          <path d="M148 150 H252" strokeWidth="2" />
          <path d="M200 112 V96 M192 102 H208" />
          {/* Orders */}
          <path d="M168 150 V240 M232 150 V240" opacity="0.65" />
          <path d="M180 150 V240 M220 150 V240" opacity="0.4" />
          {/* Door + oculus + niches */}
          <path d="M186 240 V196 C186 181 214 181 214 196 V240" />
          <path d="M192 240 V199 C192 190 208 190 208 199 V240" opacity="0.5" />
          <circle cx="200" cy="170" r="9" />
          <circle cx="200" cy="170" r="4" opacity="0.5" />
          {/* Side bays */}
          <path d="M150 240 V216 C150 208 162 208 162 216 V240" opacity="0.55" />
          <path d="M238 240 V216 C238 208 250 208 250 216 V240" opacity="0.55" />
        </g>
      )}

      {variant === "fort" && (
        <g stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round">
          {/* Water */}
          <path d="M40 246 C100 238 160 250 220 244 C280 238 330 250 368 244" strokeWidth="1" opacity="0.55" />
          <path d="M48 258 C110 252 170 262 230 256 C290 250 336 260 364 256" strokeWidth="0.8" opacity="0.35" />
          {/* Ramps + bastion */}
          <path d="M70 238 L112 172 H262 L306 238 Z" />
          <path d="M112 172 H150 V198 H172 V172 H196 V198 H218 V172 H240 V198 H262" />
          <path d="M70 238 H306" strokeWidth="1.6" />
          {/* Upper citadel */}
          <path d="M154 172 V126 H218 V172" />
          <path d="M158 126 H214" strokeWidth="2" />
          {/* Lighthouse */}
          <path d="M176 126 V96 H196 V126" />
          <path d="M172 96 H200" strokeWidth="1.6" />
          <path d="M178 88 H194 L191 96 H181 Z" />
          <path d="M186 88 V78" />
          <path d="M186 78 L202 84 L186 88" opacity="0.8" />
          {/* Gallery + cannon */}
          <path d="M160 140 H212" opacity="0.6" />
          <path d="M198 152 V148 M204 152 V148 M210 152 V148" />
          <circle cx="88" cy="214" r="4" opacity="0.6" />
          <path d="M88 214 L78 208" strokeWidth="2" opacity="0.6" />
          {/* Masonry courses */}
          <path d="M120 206 H150 M180 206 H210 M240 206 H268" strokeWidth="0.8" opacity="0.35" />
          <path d="M130 224 H160 M190 224 H220 M250 224 H280" strokeWidth="0.8" opacity="0.35" />
        </g>
      )}

      {variant === "excavation" && (
        <g stroke="currentColor" strokeWidth="1.2">
          {/* Trench */}
          <path d="M78 96 H322 V246 H78 Z" />
          <path d="M78 96 L96 80 H340 L322 96" />
          <path d="M322 96 L340 80 V230 L322 246" />
          {/* Strata */}
          <path d="M78 132 H322" strokeDasharray="4 3" opacity="0.55" />
          <path d="M78 170 H322" strokeDasharray="4 3" opacity="0.55" />
          <path d="M78 210 H322" strokeDasharray="4 3" opacity="0.55" />
          <path d="M96 80 L78 96 V132 L96 116 Z" opacity="0.3" />
          <path d="M96 116 L78 132 V170 L96 154 Z" opacity="0.2" />
          {/* Brick wall in section */}
          <g strokeWidth="1">
            <path d="M120 152 H240 V188 H120 Z" />
            <path d="M120 164 H240 M120 176 H240" opacity="0.6" />
            <path d="M136 152 V164 M164 152 V164 M192 152 V164 M220 152 V164" opacity="0.6" />
            <path d="M148 164 V176 M176 164 V176 M204 164 V176" opacity="0.6" />
          </g>
          {/* Finds */}
          <path d="M250 126 C262 132 264 144 256 150 C248 156 240 150 240 140 C240 132 244 128 250 126 Z" opacity="0.75" />
          <circle cx="144" cy="222" r="7" opacity="0.7" />
          <path d="M158 222 H176" opacity="0.5" />
          <path d="M264 210 L282 222 L268 232 L254 220 Z" opacity="0.6" />
          {/* Scale rod */}
          <path d="M86 238 H128 M86 232 V244 M128 232 V244" opacity="0.7" />
          <path d="M100 238 V234 M114 238 V234" opacity="0.6" />
        </g>
      )}

      {/* North arrow + scale */}
      <g stroke="currentColor" strokeWidth="0.9" opacity="0.6">
        <path d="M348 258 L348 236 M348 236 L344 242 M348 236 L352 242" />
        <text x="344" y="270" fontSize="7" fill="currentColor" stroke="none" fontFamily="monospace">
          N
        </text>
      </g>
      <g stroke="currentColor" strokeWidth="0.9" opacity="0.5">
        <path d="M40 276 H120 M40 272 V280 M120 272 V280 M80 272 V280" />
        <text x="40" y="290" fontSize="6" fill="currentColor" stroke="none" fontFamily="monospace">
          0 — 10 M
        </text>
      </g>
    </svg>
  );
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
      className={`plate-frame group flex flex-col border ${
        dark
          ? "border-paper/20 bg-forest-deep/70 text-paper"
          : "border-hairline bg-paper text-ink"
      } shadow-[0_30px_70px_-55px_rgba(10,31,23,0.75)]`}
    >
      <div
        className={`flex items-center justify-between border-b px-4 py-2.5 font-mono text-[9px] uppercase tracking-[0.16em] ${
          dark ? "border-paper/15 text-gold" : "border-hairline text-ink-muted"
        }`}
      >
        <span>{plateNumber}</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1 w-1 rounded-full bg-current" aria-hidden="true" />
          Measured plate · not a photograph
        </span>
      </div>

      <div
        className={`relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden ${
          dark ? "bg-forest-deep" : "bg-linen/45"
        }`}
        role="img"
        aria-label={`${title} — measured architectural study. ${caption}`}
      >
        <div
          className={`pointer-events-none absolute inset-0 opacity-60 ${
            dark
              ? "bg-[radial-gradient(circle_at_50%_45%,rgba(217,185,121,0.16),transparent_62%)]"
              : "bg-[radial-gradient(circle_at_50%_42%,rgba(251,248,241,0.9),transparent_65%)]"
          }`}
          aria-hidden="true"
        />
        <div
          className={`relative h-full w-full p-4 transition-transform duration-700 ease-out group-hover:scale-[1.02] sm:p-6 ${
            dark ? "text-gold/70" : "text-forest/60"
          }`}
        >
          <PlateDrawing variant={variant} />
        </div>

        <div
          className={`absolute bottom-3 left-3 border px-2 py-1 font-mono text-[8px] uppercase tracking-[0.12em] ${
            dark
              ? "border-paper/20 bg-forest/85 text-ivory/75"
              : "border-hairline bg-paper/90 text-ink-muted"
          }`}
        >
          Archival photography pending licensing
        </div>
      </div>

      <figcaption
        className={`flex flex-col gap-1.5 border-t p-4 ${
          dark ? "border-paper/15" : "border-hairline"
        }`}
      >
        <span className="font-serif text-lg font-semibold leading-snug">{title}</span>
        <span
          className={`text-xs leading-relaxed ${
            dark ? "text-ivory/70" : "text-ink-muted"
          }`}
        >
          {caption}
        </span>
        {coordinates ? (
          <span
            className={`pt-1 font-mono text-[10px] ${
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
