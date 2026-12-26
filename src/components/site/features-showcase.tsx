"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  Mic,
  Newspaper,
  Sparkles,
  Layers,
} from "lucide-react";
import type { FeatureItem } from "@/db/schema";
import { PhotoEnsemble } from "@/components/ui/photo-ensemble";

const categoryMeta = {
  all: { label: "All Features", index: "00", color: "bg-brand-purple" },
  press: { label: "Press & Media", index: "01", color: "bg-goldenrod" },
  spotlight: { label: "Spotlights", index: "02", color: "bg-brand-purple" },
  talk: { label: "Talks & Panels", index: "03", color: "bg-accent-mint" },
  "case-study": { label: "Deep Dives", index: "04", color: "bg-accent-coral" },
} as const;

type FilterKey = keyof typeof categoryMeta;

const categoryIcon = {
  press: Newspaper,
  spotlight: Sparkles,
  talk: Mic,
  "case-study": Layers,
};

export function FeaturesShowcase({ items }: { items: FeatureItem[] }) {
  const [filter, setFilter] = useState<FilterKey>("all");

  const visibleItems =
    filter === "all"
      ? items
      : items.filter((item) => item.category === filter);

  return (
    <div className="space-y-8">
      {/* Quirky Folder-Style Category Tabs */}
      <div className="flex flex-wrap items-end gap-2 border-b border-border-subtle/70 pb-0">
        {(Object.keys(categoryMeta) as FilterKey[]).map((key) => {
          const meta = categoryMeta[key];
          const isActive = filter === key;
          const count =
            key === "all"
              ? items.length
              : items.filter((i) => i.category === key).length;

          return (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`relative flex cursor-pointer items-center gap-2 overflow-hidden rounded-t-2xl px-4 py-2.5 text-sm font-bold transition-all ${
                isActive
                  ? "glass-panel -mb-px border-b-0 text-ink"
                  : "glass-tab-inactive text-ink-muted opacity-80 hover:opacity-100"
              }`}
            >
              <span
                className={`absolute inset-x-0 top-0 h-1 ${meta.color} ${
                  isActive ? "opacity-100" : "opacity-40"
                }`}
              />
              <span className="font-mono text-[11px] text-goldenrod">
                {meta.index}
              </span>
              <span>{meta.label}</span>
              <span className="font-mono text-[11px] text-ink-muted">
                ({count})
              </span>
            </button>
          );
        })}
      </div>

      {/* Feature Cards with Embedded Photo Ensembles */}
      {visibleItems.length === 0 ? (
        <div className="glass-panel rounded-3xl p-10 text-center">
          <p className="font-mono text-sm text-ink-muted">
            No items in this folder yet — add one in /admin.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {visibleItems.map((item) => {
            const Icon = categoryIcon[item.category];
            return (
              <article
                key={item.id}
                className="glass-panel space-y-6 rounded-3xl p-6 sm:p-8"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-bold">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-purple/15 px-3 py-1 text-brand-purple">
                        <Icon className="h-3.5 w-3.5" />
                        {item.publication}
                      </span>
                      <span className="rounded-full bg-goldenrod-soft px-3 py-1 text-goldenrod">
                        {item.publishedLabel}
                      </span>
                    </div>

                    <h2 className="font-sans text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                      {item.title}
                    </h2>

                    <p className="font-body max-w-3xl text-sm leading-relaxed text-ink-muted sm:text-base">
                      {item.summary}
                    </p>
                  </div>

                  {item.externalUrl && (
                    <a
                      href={item.externalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand-purple px-5 py-2.5 text-xs font-bold text-white transition hover:bg-brand-purple-hover"
                    >
                      {item.externalLabel || "View Feature"}
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  )}
                </div>

                {/* Key Highlights */}
                {item.highlights.length > 0 && (
                  <ul className="grid gap-2.5 border-y border-border-subtle/70 py-4 sm:grid-cols-2 lg:grid-cols-3">
                    {item.highlights.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2 font-body text-xs text-ink sm:text-sm"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-mint" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Supporting Photo Ensemble */}
                <PhotoEnsemble
                  items={item.mediaGallery}
                  title="Behind the Scenes & Supporting Photos"
                />
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}