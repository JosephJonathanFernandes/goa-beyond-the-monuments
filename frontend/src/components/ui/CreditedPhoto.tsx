import Image from "next/image";
import { photoUrl, type PhotoCredit } from "@/lib/photos";

interface CreditedPhotoProps {
  credit: PhotoCredit;
  /** e.g. "aspect-[4/3]" — defaults to a tall editorial crop. */
  className?: string;
  priority?: boolean;
  sizes?: string;
}

/**
 * A freely licensed photograph with its credit rendered inline
 * (author, licence, and source page) — never a bare image.
 */
export function CreditedPhoto({
  credit,
  className = "aspect-[4/3]",
  priority = false,
  sizes = "(max-width: 768px) 100vw, 560px",
}: CreditedPhotoProps) {
  return (
    <figure className="flex flex-col gap-2">
      <div className={`relative w-full overflow-hidden border border-hairline bg-linen ${className}`}>
        <Image
          src={photoUrl(credit, 1400)}
          alt={credit.caption}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
          unoptimized
        />
      </div>
      <figcaption className="font-mono text-[10px] leading-relaxed text-ink-muted">
        Photo:{" "}
        <a
          href={credit.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="text-forest underline hover:text-terracotta"
        >
          {credit.author}
        </a>{" "}
        ·{" "}
        <a
          href={credit.licenseUrl}
          target="_blank"
          rel="noreferrer"
          className="text-forest underline hover:text-terracotta"
        >
          {credit.license}
        </a>{" "}
        · via Wikimedia Commons · Resized for web
        <span className="mt-0.5 block normal-case tracking-normal">{credit.caption}</span>
      </figcaption>
    </figure>
  );
}
