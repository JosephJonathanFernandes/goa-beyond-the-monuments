import { VerificationStatus } from "@/lib/heritage-data";

const STATUS_CONFIG: Record<
  VerificationStatus,
  { label: string; className: string; dotClass: string }
> = {
  verified: {
    label: "Verified Baseline",
    className: "border-forest/25 bg-forest/[0.07] text-forest",
    dotClass: "bg-forest",
  },
  scholarly_interpretation: {
    label: "Scholarly Interpretation",
    className: "border-gold/45 bg-gold/[0.12] text-ink",
    dotClass: "bg-gold",
  },
  oral_tradition: {
    label: "Oral Tradition",
    className: "border-terracotta/40 bg-terracotta/[0.09] text-terracotta",
    dotClass: "bg-terracotta",
  },
  evidence_gap: {
    label: "Evidence Gap",
    className: "border-ink-muted/30 bg-linen text-ink-muted",
    dotClass: "bg-ink-muted",
  },
  placeholder_pending: {
    label: "Citation Pending",
    className: "border-hairline bg-paper text-ink-muted",
    dotClass: "bg-gold",
  },
};

interface EvidenceBadgeProps {
  status: VerificationStatus;
  customLabel?: string;
}

export function EvidenceBadge({ status, customLabel }: EvidenceBadgeProps) {
  const config = STATUS_CONFIG[status];

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-[0.3rem] font-mono text-[9px] uppercase tracking-[0.12em] ${config.className}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ring-2 ring-current/10 ${config.dotClass}`}
        aria-hidden="true"
      />
      {customLabel ?? config.label}
    </span>
  );
}
