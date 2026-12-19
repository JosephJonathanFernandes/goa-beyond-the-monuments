interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  theme?: "light" | "dark";
  /** Render the title as h1 (page-level heading) instead of h2. */
  as?: "h1" | "h2";
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  align = "left",
  theme = "light",
  as = "h2",
}: SectionHeaderProps) {
  const isDark = theme === "dark";
  const alignClasses =
    align === "center" ? "mx-auto items-center text-center" : "items-start text-left";
  const TitleTag = as;
  const titleSize =
    as === "h1"
      ? "text-[clamp(2.4rem,5vw,4rem)]"
      : "text-[clamp(2rem,3.4vw,2.85rem)]";

  return (
    <div className={`flex max-w-3xl flex-col gap-4 ${alignClasses}`}>
      <div
        className={`flex items-center gap-3 ${align === "center" ? "justify-center" : ""}`}
      >
        <span
          className={`h-px w-8 ${isDark ? "bg-gold/60" : "bg-terracotta/60"}`}
          aria-hidden="true"
        />
        <p
          className={`font-mono text-[10px] uppercase tracking-[0.24em] ${
            isDark ? "text-gold" : "text-terracotta"
          }`}
        >
          {eyebrow}
        </p>
      </div>
      <TitleTag
        className={`balance font-serif ${titleSize} font-medium leading-[1.02] tracking-tight ${
          isDark ? "text-paper" : "text-ink"
        }`}
      >
        {title}
      </TitleTag>
      {description ? (
        <p
          className={`pretty max-w-2xl text-[15px] leading-relaxed sm:text-base ${
            isDark ? "text-shell/70" : "text-ink-muted"
          }`}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
