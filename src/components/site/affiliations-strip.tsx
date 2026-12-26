import Image from "next/image";
import { ArrowUpRight, Building2 } from "lucide-react";
import type { AffiliationItem } from "@/db/schema";

const accentMap = {
  purple: {
    bar: "bg-brand-purple",
    badge: "border-brand-purple/30 bg-brand-purple/10 text-brand-purple",
  },
  goldenrod: {
    bar: "bg-goldenrod",
    badge: "border-goldenrod/40 bg-goldenrod-soft/75 text-goldenrod",
  },
  mint: {
    bar: "bg-accent-mint",
    badge: "border-accent-mint/35 bg-accent-mint/10 text-accent-mint",
  },
  coral: {
    bar: "bg-accent-coral",
    badge: "border-accent-coral/35 bg-accent-coral/10 text-accent-coral",
  },
  sky: {
    bar: "bg-accent-sky",
    badge: "border-accent-sky/35 bg-accent-sky/10 text-accent-sky",
  },
};

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

export function AffiliationsStrip({
  affiliations,
}: {
  affiliations: AffiliationItem[];
}) {
  if (!affiliations || affiliations.length === 0) return null;

  return (
    <section
      id="affiliations"
      className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 lg:pb-20"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-widest text-brand-purple uppercase">
            <Building2 className="h-3.5 w-3.5 text-goldenrod" />
            Organizational Affiliations
          </span>
          <h2 className="mt-1 font-sans text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Communities &amp; Movements I Build With
          </h2>
        </div>

        <span className="rounded-md border border-border-subtle bg-surface/80 px-2.5 py-1 font-mono text-[11px] font-bold text-ink-muted">
          {String(affiliations.length).padStart(2, "0")} AFFILIATIONS
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {affiliations.map((item) => {
          const style = accentMap[item.accent] ?? accentMap.purple;

          return (
            <article
              key={item.id}
              className="group glass-panel relative flex flex-col justify-between overflow-hidden rounded-xl p-5 transition duration-200 hover:-translate-y-0.5 hover:border-goldenrod/70"
            >
              <span
                className={`absolute inset-x-0 top-0 h-1 ${style.bar}`}
              />

              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  {/* Org Logo or Monogram Block */}
                  <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border-subtle bg-canvas font-mono text-xs font-bold text-brand-purple">
                    {item.logoUrl ? (
                      <Image
                        src={item.logoUrl}
                        alt={`${item.organization} logo`}
                        fill
                        sizes="48px"
                        className="object-contain p-1.5"
                      />
                    ) : (
                      <span>{getInitials(item.organization)}</span>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-1">
                    <span
                      className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${style.badge}`}
                    >
                      {item.category}
                    </span>
                    <span className="font-mono text-[11px] text-ink-muted">
                      {item.period}
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="font-sans text-base font-extrabold text-ink">
                    {item.organization}
                  </h3>
                  <p className="font-mono text-xs font-bold text-brand-purple">
                    {item.role}
                  </p>
                </div>

                {item.description && (
                  <p className="font-body text-xs leading-relaxed text-ink-muted sm:text-sm">
                    {item.description}
                  </p>
                )}
              </div>

              {item.websiteUrl && (
                <div className="mt-4 border-t border-border-subtle/70 pt-3">
                  <a
                    href={item.websiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-xs font-bold text-ink-muted transition hover:text-brand-purple"
                  >
                    Visit Organization
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}