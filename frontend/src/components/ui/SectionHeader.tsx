interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  theme?: "light" | "dark";
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  align = "left",
  theme = "light",
}: SectionHeaderProps) {
  const isDark = theme === "dark";
  const alignClasses =
    align === "center" ? "mx-auto items-center text-center" : "items-start text-left";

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
      <h2
        className={`balance font-serif text-[clamp(2rem,3.4vw,2.85rem)] font-medium leading-[1.02] tracking-tight ${
          isDark ? "text-paper" : "text-ink"
        }`}
      >
        {title}
      </h2>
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
