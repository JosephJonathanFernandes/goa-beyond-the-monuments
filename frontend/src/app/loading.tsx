import { Container } from "@/components/ui/Container";

/**
 * Route-level loading state. Keeps the archive's visual language while a
 * dossier or explorer record resolves, and announces progress to assistive tech.
 */
export default function Loading() {
  return (
    <div>
      <section className="relative overflow-hidden border-b border-forest-deep bg-forest text-shell">
        <div className="absolute inset-0 opacity-[0.05] azulejo" aria-hidden="true" />
        <Container className="relative py-10 sm:py-14">
          <div className="flex items-center gap-3">
            <span className="font-serif text-2xl italic leading-none text-gold/70">
              &nbsp;
            </span>
            <span className="h-px w-8 bg-gold/40" aria-hidden="true" />
            <span className="h-3 w-40 animate-pulse rounded-sm bg-shell/20" />
          </div>
          <div className="mt-6 h-10 w-full max-w-xl animate-pulse rounded-sm bg-shell/15 sm:h-14" />
          <div className="mt-4 h-4 w-full max-w-md animate-pulse rounded-sm bg-shell/10" />
        </Container>
      </section>

      <div className="bg-ivory py-14">
        <Container className="flex flex-col gap-8">
          <div
            className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-forest"
            role="status"
            aria-live="polite"
          >
            <span className="inline-block h-2 w-2 animate-ping rounded-full bg-terracotta" aria-hidden="true" />
            Retrieving the record…
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {[0, 1, 2, 3].map((index) => (
              <div
                key={index}
                className="flex flex-col gap-3 border border-hairline bg-paper p-6"
                aria-hidden="true"
              >
                <div className="h-3 w-28 animate-pulse rounded-sm bg-linen" />
                <div className="h-6 w-3/4 animate-pulse rounded-sm bg-linen" />
                <div className="h-3 w-full animate-pulse rounded-sm bg-linen/80" />
                <div className="h-3 w-5/6 animate-pulse rounded-sm bg-linen/80" />
                <div className="mt-2 h-16 w-full animate-pulse rounded-sm bg-linen/60" />
              </div>
            ))}
          </div>
        </Container>
      </div>
      <span className="sr-only">Loading the requested page from the heritage archive.</span>
    </div>
  );
}
