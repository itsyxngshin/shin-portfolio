"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Images,
  PlayCircle,
  X,
} from "lucide-react";
import type { MediaGalleryItem } from "@/db/schema";

interface PhotoEnsembleProps {
  items: MediaGalleryItem[];
  title?: string;
  compact?: boolean;
}

export function PhotoEnsemble({
  items,
  title = "Visual Context",
  compact = false,
}: PhotoEnsembleProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % items.length
        );
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + items.length) % items.length
        );
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, items.length]);

  if (!items || items.length === 0) return null;

  const gridCols =
    items.length === 1
      ? "grid-cols-1"
      : items.length === 2
        ? "grid-cols-1 sm:grid-cols-2"
        : compact
          ? "grid-cols-2 sm:grid-cols-3"
          : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";

  const activeItem = activeIndex !== null ? items[activeIndex] : null;

  return (
    <div className="space-y-3">
      {/* Header Strip */}
      <div className="flex items-center justify-between">
        <div className="inline-flex items-center gap-2 font-mono text-xs font-bold tracking-wider text-ink-muted uppercase">
          <Images className="h-3.5 w-3.5 text-brand-purple" />
          <span>{title}</span>
        </div>
        <span className="rounded-full bg-goldenrod-soft px-2.5 py-0.5 font-mono text-[11px] font-bold text-goldenrod">
          {items.length} {items.length === 1 ? "FRAME" : "FRAMES"}
        </span>
      </div>

      {/* Ensemble Grid */}
      <div className={`grid gap-4 ${gridCols}`}>
        {items.map((item, idx) => {
          // Make the first photo span wider when there are 3+ photos in full mode
          const isLeadFrame = !compact && items.length >= 3 && idx === 0;

          return (
            <figure
              key={`${item.url}-${idx}`}
              className={`group glass-panel flex flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-0.5 hover:border-goldenrod/70 ${
                isLeadFrame ? "sm:col-span-2 lg:col-span-2" : ""
              }`}
            >
              <button
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`relative w-full cursor-pointer overflow-hidden bg-surface text-left ${
                  isLeadFrame ? "aspect-[16/9]" : "aspect-[4/3]"
                }`}
                aria-label={`Open photo ${idx + 1}: ${item.alt}`}
              >
                {item.type === "video" ? (
                  <video
                    src={item.url}
                    muted
                    loop
                    playsInline
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Image
                    src={item.url}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}

                {/* Frame Index & Context Tag */}
                <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-black/60 px-2.5 py-0.5 font-mono text-[10px] font-bold text-white backdrop-blur-md">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  {item.contextTag && (
                    <span className="rounded-full bg-goldenrod px-2.5 py-0.5 font-mono text-[10px] font-bold text-zinc-950 shadow-sm">
                      {item.contextTag}
                    </span>
                  )}
                </div>

                {/* Hover Expand Pill */}
                <span className="pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 font-mono text-[10px] font-bold text-white opacity-0 backdrop-blur-md transition-opacity group-hover:opacity-100">
                  {item.type === "video" ? (
                    <PlayCircle className="h-3.5 w-3.5 text-goldenrod" />
                  ) : (
                    <Expand className="h-3 w-3 text-goldenrod" />
                  )}
                  Inspect
                </span>
              </button>

              {/* Context Caption */}
              <figcaption className="flex flex-1 flex-col justify-between gap-1.5 border-t border-border-subtle/70 p-3.5">
                <p className="font-body text-xs leading-relaxed text-ink-muted sm:text-sm">
                  {item.caption}
                </p>
              </figcaption>
            </figure>
          );
        })}
      </div>

      {/* Fullscreen Glass Lightbox */}
      {activeItem && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.alt}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0d0a16]/85 p-4 backdrop-blur-xl sm:p-8"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="glass-panel relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Lightbox Top Bar */}
            <div className="flex items-center justify-between border-b border-border-subtle/70 px-5 py-3">
              <div className="flex items-center gap-2.5 font-mono text-xs">
                <span className="font-bold text-goldenrod">
                  FRAME {String(activeIndex + 1).padStart(2, "0")} /{" "}
                  {String(items.length).padStart(2, "0")}
                </span>
                {activeItem.contextTag && (
                  <span className="rounded-full bg-brand-purple/15 px-2.5 py-0.5 text-[11px] font-bold text-brand-purple">
                    {activeItem.contextTag}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Close lightbox"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border-subtle bg-surface text-ink transition hover:border-goldenrod"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Media Stage */}
            <div className="relative aspect-[16/10] w-full bg-black/40">
              {activeItem.type === "video" ? (
                <video
                  src={activeItem.url}
                  controls
                  autoPlay
                  className="h-full w-full object-contain"
                />
              ) : (
                <Image
                  src={activeItem.url}
                  alt={activeItem.alt}
                  fill
                  sizes="100vw"
                  className="object-contain"
                />
              )}

              {items.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() =>
                      setActiveIndex(
                        (activeIndex - 1 + items.length) % items.length
                      )
                    }
                    className="absolute top-1/2 left-3 -translate-y-1/2 cursor-pointer rounded-full bg-black/60 p-2.5 text-white backdrop-blur-md transition hover:bg-brand-purple"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() =>
                      setActiveIndex((activeIndex + 1) % items.length)
                    }
                    className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-full bg-black/60 p-2.5 text-white backdrop-blur-md transition hover:bg-brand-purple"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {/* Full Caption Bar */}
            <div className="border-t border-border-subtle/70 bg-canvas/70 px-6 py-4">
              <p className="font-sans text-sm font-bold text-ink">
                {activeItem.alt}
              </p>
              <p className="font-body mt-1 text-sm leading-relaxed text-ink-muted">
                {activeItem.caption}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}