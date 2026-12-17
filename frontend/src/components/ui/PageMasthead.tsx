import { ReactNode } from "react";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs, breadcrumbJsonLd, type Crumb } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";

interface PageMastheadProps {
  index: string;
  eyebrow: string;
  title: string;
  description: string;
  meta?: string[];
  /** Optional breadcrumb trail, rendered at the foot of the masthead. */
  crumbs?: Crumb[];
  children?: ReactNode;
}

export function PageMasthead({
  index,
  eyebrow,
  title,
  description,
  meta = [],
  crumbs,
  children,
}: PageMastheadProps) {
  return (
    <section className="relative overflow-hidden border-b border-forest-deep bg-forest text-shell">
      {crumbs ? <JsonLd data={breadcrumbJsonLd(crumbs)} /> : null}
      <div className="absolute inset-0 opacity-[0.05] azulejo" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-gold/10 blur-3xl"
        aria-hidden="true"
      />

      <Container className="relative py-12 sm:py-16">
        <div className="grid items-end gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-8">
            <div className="flex items-center gap-3">
              <span className="font-serif text-2xl italic leading-none text-gold/70">
                {index}
              </span>
              <span className="h-px w-8 bg-gold/50" aria-hidden="true" />
              <p className="eyebrow text-gold">{eyebrow}</p>
            </div>

            <h1 className="balance mt-5 font-serif text-[clamp(2.4rem,5.4vw,4.6rem)] font-medium leading-[0.95] tracking-tight text-paper">
              {title}
            </h1>
          </div>

          <div className="flex flex-col gap-5 lg:col-span-4">
            <p className="pretty text-sm leading-relaxed text-shell/70">{description}</p>

            {meta.length > 0 ? (
              <ul className="flex flex-wrap gap-x-6 gap-y-3 border-t border-paper/15 pt-4">
                {meta.map((item) => (
                  <li key={item} className="font-mono text-[9px] uppercase tracking-[0.14em] text-shell/60">
                    {item}
                  </li>
                ))}
              </ul>
            ) : null}

            {children}
          </div>
        </div>
        {crumbs ? (
          <div className="mt-10 border-t border-paper/15 pt-4">
            <Breadcrumbs items={crumbs} tone="dark" />
          </div>
        ) : null}
      </Container>
    </section>
  );
}
