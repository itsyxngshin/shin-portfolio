import { ArrowUpRight, Download, Sparkles } from "lucide-react";
import type { SiteProfile } from "@/db/schema";
import { HeroMediaSlideshow } from "@/components/site/hero-media-slideshow";

const badgeAccentMap = {
  purple: "border-l-brand-purple text-brand-purple",
  goldenrod: "border-l-goldenrod text-goldenrod",
  mint: "border-l-accent-mint text-accent-mint",
  coral: "border-l-accent-coral text-accent-coral",
};

export function HeroSection({ profile }: { profile: SiteProfile }) {
  return (
    <section className="mx-auto w-full max-w-6xl overflow-x-clip px-4 pt-6 pb-12 sm:px-6 sm:pt-10 sm:pb-16 lg:pt-14 lg:pb-20">
      {/* Side-by-Side Name/Tagline + Profile Slideshow across all screen sizes */}
      <div className="grid grid-cols-12 items-center gap-4 sm:gap-8 lg:gap-12">
        {/* Left Column: Role, Full Name & Tagline */}
        <div className="col-span-7 space-y-3 sm:space-y-5 lg:space-y-6">
          <div className="inline-flex max-w-full items-center gap-1.5 rounded-md border border-goldenrod/35 border-l-4 border-l-goldenrod bg-goldenrod-soft/75 px-2.5 py-1 font-mono text-[10px] font-bold text-goldenrod sm:px-3.5 sm:py-1.5 sm:text-xs">
            <Sparkles className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
            <span className="truncate">{profile.roleTitle}</span>
          </div>

          <h1 className="font-sans text-2xl leading-[1.08] font-extrabold tracking-tight text-ink sm:text-4xl md:text-5xl lg:text-6xl">
            <span className="block text-sm font-bold text-ink-muted sm:inline sm:text-inherit sm:font-extrabold sm:text-ink">
              {profile.heroHeadlinePrefix}{" "}
            </span>
            <span className="block text-brand-purple">{profile.fullName}</span>
          </h1>

          <p className="font-body max-w-xl text-xs leading-relaxed text-ink-muted sm:text-base lg:text-lg">
            {profile.heroTagline}
          </p>

          {/* Desktop/Tablet CTAs inside left column */}
          <div className="hidden flex-wrap items-center gap-3.5 pt-2 md:flex">
            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-lg bg-brand-purple px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-purple/25 transition hover:-translate-y-0.5 hover:bg-brand-purple-hover"
            >
              Get in touch
              <ArrowUpRight className="h-4 w-4" />
            </a>

            {profile.cvUrl && (
              <a
                href={profile.cvUrl}
                target={profile.cvUrl.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
                className="glass-panel inline-flex items-center gap-2 rounded-lg px-6 py-3.5 text-sm font-bold text-ink transition hover:-translate-y-0.5 hover:border-goldenrod"
              >
                <Download className="h-4 w-4 text-goldenrod" />
                Download CV
              </a>
            )}
          </div>
        </div>

        {/* Right Column: Portrait & Interactive Slideshow */}
        <div className="relative col-span-5 mx-auto w-full max-w-md">
          {/* Decorative Goldenrod & Purple Backdrops */}
          <div
            aria-hidden="true"
            className="absolute -inset-2 -z-10 rounded-2xl bg-gradient-to-tr from-goldenrod/40 via-goldenrod/20 to-brand-purple/25 blur-xl sm:-inset-4 sm:rounded-3xl sm:blur-2xl"
          />
          <div
            aria-hidden="true"
            className="absolute -top-1.5 -right-1.5 -z-10 h-full w-full rounded-xl bg-goldenrod/85 sm:-top-3 sm:-right-3 sm:rounded-2xl dark:bg-goldenrod/70"
          />

          <HeroMediaSlideshow profile={profile} />

          {/* Floating Desktop Feature Badges */}
          {profile.heroBadges[0] && (
            <div
              className={`glass-panel absolute top-12 -right-6 z-20 hidden max-w-[205px] rounded-xl border-l-4 px-4 py-2.5 lg:block ${
                badgeAccentMap[profile.heroBadges[0].accent]
              }`}
            >
              <p className="font-sans text-xs font-extrabold text-ink">
                {profile.heroBadges[0].title}
              </p>
              <p className="font-mono text-[11px] font-bold">
                {profile.heroBadges[0].subtitle}
              </p>
            </div>
          )}

          {profile.heroBadges[1] && (
            <div
              className={`glass-panel absolute bottom-20 -left-7 z-20 hidden max-w-[215px] rounded-xl border-l-4 px-4 py-2.5 lg:block ${
                badgeAccentMap[profile.heroBadges[1].accent]
              }`}
            >
              <p className="font-sans text-xs font-extrabold text-ink">
                {profile.heroBadges[1].title}
              </p>
              <p className="font-mono text-[11px] font-bold">
                {profile.heroBadges[1].subtitle}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Full-Width Mobile CTAs & Badges Row */}
      <div className="mt-6 space-y-4 md:hidden">
        <div className="grid grid-cols-2 gap-2.5">
          <a
            href="#contact"
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-brand-purple px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-brand-purple/25 transition hover:bg-brand-purple-hover sm:text-sm"
          >
            Get in touch
            <ArrowUpRight className="h-4 w-4" />
          </a>

          {profile.cvUrl && (
            <a
              href={profile.cvUrl}
              target={profile.cvUrl.startsWith("http") ? "_blank" : undefined}
              rel="noreferrer"
              className="glass-panel inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-bold text-ink transition hover:border-goldenrod sm:text-sm"
            >
              <Download className="h-4 w-4 text-goldenrod" />
              Download CV
            </a>
          )}
        </div>

        {profile.heroBadges.length > 0 && (
          <div className="grid grid-cols-2 gap-2.5">
            {profile.heroBadges.map((badge) => (
              <div
                key={badge.title}
                className={`glass-panel rounded-xl border-l-4 px-3 py-2.5 ${
                  badgeAccentMap[badge.accent]
                }`}
              >
                <p className="font-sans text-xs font-extrabold text-ink">
                  {badge.title}
                </p>
                <p className="font-mono text-[10px] font-bold">
                  {badge.subtitle}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}