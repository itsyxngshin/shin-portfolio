"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  ImageIcon,
  Pause,
  Play,
} from "lucide-react";
import type { MediaGalleryItem, SiteProfile } from "@/db/schema";

interface HeroMediaSlideshowProps {
  profile: SiteProfile;
}

export function HeroMediaSlideshow({ profile }: HeroMediaSlideshowProps) {
  const slides = useMemo<MediaGalleryItem[]>(() => {
    const list: MediaGalleryItem[] = [];
    const extras = (profile.heroSlides ?? []).filter((item) => Boolean(item.url));

    if (profile.portraitUrl) {
      const alreadyIncluded = extras.some(
        (item) => item.url === profile.portraitUrl
      );
      if (!alreadyIncluded) {
        list.push({
          url: profile.portraitUrl,
          alt: `${profile.fullName} portrait`,
          type: profile.portraitType === "video" ? "video" : "image",
          contextTag: "PROFILE",
          caption: profile.roleTitle,
        });
      }
    }

    return [...list, ...extras];
  }, [
    profile.portraitUrl,
    profile.portraitType,
    profile.fullName,
    profile.roleTitle,
    profile.heroSlides,
  ]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);

  const total = slides.length;
  const safeIndex = total > 0 ? activeIndex % total : 0;
  const current = slides[safeIndex];

  useEffect(() => {
    if (total <= 1 || paused || hovered) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [total, paused, hovered]);

  function goPrev() {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }

  function goNext() {
    setActiveIndex((prev) => (prev + 1) % total);
  }

  return (
    <div
      className="glass-panel overflow-hidden rounded-2xl p-3"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Visual Stage */}
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-border-subtle/80 bg-surface">
        {total === 0 ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-brand-purple/15 via-goldenrod/15 to-accent-mint/15 p-6 text-center">
            <ImageIcon className="h-9 w-9 text-brand-purple/75" />
            <p className="font-mono text-xs font-bold text-ink-muted">
              Upload your profile photo &amp; slideshow frames in /admin
            </p>
          </div>
        ) : (
          slides.map((slide, idx) => {
            const isActive = idx === safeIndex;
            return (
              <div
                key={`${slide.url}-${idx}`}
                aria-hidden={!isActive}
                className={`absolute inset-0 transition-all duration-700 ease-out ${
                  isActive
                    ? "z-10 scale-100 opacity-100"
                    : "pointer-events-none z-0 scale-[1.03] opacity-0"
                }`}
              >
                {slide.type === "video" ? (
                  <video
                    src={slide.url}
                    aria-label={slide.alt}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Image
                    src={slide.url}
                    alt={slide.alt || `${profile.fullName} slide ${idx + 1}`}
                    fill
                    priority={idx === 0}
                    sizes="(max-width: 768px) 100vw, 448px"
                    className="object-cover"
                  />
                )}
              </div>
            );
          })
        )}

        {/* Top Overlay: Frame Index & Context Tag */}
        {current && (
          <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-center justify-between gap-2">
            <span className="rounded-md bg-black/65 px-2.5 py-1 font-mono text-[10px] font-bold tracking-wider text-white backdrop-blur-md">
              {String(safeIndex + 1).padStart(2, "0")} /{" "}
              {String(total).padStart(2, "0")}
            </span>

            {current.contextTag && (
              <span className="rounded-md bg-goldenrod px-2.5 py-1 font-mono text-[10px] font-bold tracking-wider text-zinc-950 uppercase shadow-sm">
                {current.contextTag}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Caption & Slideshow Controls Footer */}
      {total > 0 && (
        <div className="mt-3 space-y-2.5 px-1">
          {current?.caption && (
            <p className="font-body line-clamp-2 min-h-[2.25rem] text-xs leading-relaxed text-ink-muted">
              {current.caption}
            </p>
          )}

          {total > 1 && (
            <div className="flex items-center justify-between gap-3 border-t border-border-subtle/70 pt-2.5">
              {/* Segmented Slide Selector Bars */}
              <div
                className="flex flex-1 items-center gap-1.5"
                role="tablist"
                aria-label="Hero slideshow frames"
              >
                {slides.map((slide, idx) => {
                  const active = idx === safeIndex;
                  return (
                    <button
                      key={`${slide.url}-bar-${idx}`}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`Show slide ${idx + 1}`}
                      onClick={() => setActiveIndex(idx)}
                      className={`h-2 flex-1 cursor-pointer rounded-xs transition-all ${
                        active
                          ? "bg-brand-purple"
                          : "bg-border-subtle hover:bg-goldenrod/70"
                      }`}
                    />
                  );
                })}
              </div>

              {/* Crisp Square Controls */}
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? "Play slideshow" : "Pause slideshow"}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-border-subtle bg-canvas text-ink transition hover:border-goldenrod hover:text-goldenrod"
                >
                  {paused ? (
                    <Play className="h-3.5 w-3.5" />
                  ) : (
                    <Pause className="h-3.5 w-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous photo"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-border-subtle bg-canvas text-ink transition hover:border-brand-purple hover:text-brand-purple"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next photo"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-border-subtle bg-canvas text-ink transition hover:border-brand-purple hover:text-brand-purple"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}