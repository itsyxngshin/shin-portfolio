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
      className="glass-panel overflow-hidden rounded-xl p-1.5 sm:rounded-2xl sm:p-3"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Visual Stage */}
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg border border-border-subtle/80 bg-surface sm:rounded-xl">
        {total === 0 ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-brand-purple/15 via-goldenrod/15 to-accent-mint/15 p-3 text-center sm:p-6">
            <ImageIcon className="h-6 w-6 text-brand-purple/75 sm:h-9 sm:w-9" />
            <p className="font-mono text-[10px] leading-snug font-bold text-ink-muted sm:text-xs">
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
                    unoptimized={slide.url.startsWith("/api/media/")}
                    sizes="(max-width: 640px) 42vw, (max-width: 1024px) 45vw, 448px"
                    className="object-cover"
                  />
                )}
              </div>
            );
          })
        )}

        {/* Top Overlay: Frame Index & Context Tag */}
        {current && (
          <div className="pointer-events-none absolute inset-x-2 top-2 z-20 flex items-center justify-between gap-1.5 sm:inset-x-3 sm:top-3 sm:gap-2">
            <span className="rounded-sm bg-black/65 px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-wider text-white backdrop-blur-md sm:rounded-md sm:px-2.5 sm:py-1 sm:text-[10px]">
              {String(safeIndex + 1).padStart(2, "0")} /{" "}
              {String(total).padStart(2, "0")}
            </span>

            {current.contextTag && (
              <span className="hidden rounded-md bg-goldenrod px-2.5 py-1 font-mono text-[10px] font-bold tracking-wider text-zinc-950 uppercase shadow-sm sm:inline-block">
                {current.contextTag}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Caption & Slideshow Controls Footer */}
      {total > 0 && (
        <div className="mt-2 space-y-2 px-0.5 sm:mt-3 sm:space-y-2.5 sm:px-1">
          {current?.caption && (
            <p className="font-body hidden min-h-[2.25rem] line-clamp-2 text-xs leading-relaxed text-ink-muted sm:block">
              {current.caption}
            </p>
          )}

          {total > 1 && (
            <div className="flex items-center justify-between gap-2 border-t border-border-subtle/70 pt-2 sm:gap-3 sm:pt-2.5">
              {/* Segmented Slide Selector Bars */}
              <div
                className="flex flex-1 items-center gap-1 sm:gap-1.5"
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
                      className={`h-1.5 flex-1 cursor-pointer rounded-xs transition-all sm:h-2 ${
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
                  className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border border-border-subtle bg-canvas text-ink transition hover:border-goldenrod hover:text-goldenrod sm:h-8 sm:w-8"
                >
                  {paused ? (
                    <Play className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  ) : (
                    <Pause className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous photo"
                  className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border border-border-subtle bg-canvas text-ink transition hover:border-brand-purple hover:text-brand-purple sm:h-8 sm:w-8"
                >
                  <ChevronLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next photo"
                  className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border border-border-subtle bg-canvas text-ink transition hover:border-brand-purple hover:text-brand-purple sm:h-8 sm:w-8"
                >
                  <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}