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
  const alignClasses = align === "center" ? "mx-auto text-center items-center" : "items-start";

  return (
    <div className={`flex max-w-3xl flex-col gap-3 ${alignClasses}`}>
      <p
        className={`font-mono text-xs uppercase tracking-[0.2em] ${
          isDark ? "text-gold" : "text-terracotta"
        }`}
      >
        {eyebrow}
      </p>
      <h2
        className={`font-serif text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-[2.75rem] ${
          isDark ? "text-paper" : "text-ink"
        }`}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={`text-base leading-relaxed sm:text-lg ${
            isDark ? "text-ivory/80" : "text-ink-muted"
          }`}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
