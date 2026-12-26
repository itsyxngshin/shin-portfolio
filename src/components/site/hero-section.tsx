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
    <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 pt-8 pb-16 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:pt-14 lg:pb-24">
      {/* Left Column: Copy & CTAs */}
      <div className="space-y-6 lg:col-span-7">
        <div className="inline-flex items-center gap-2 rounded-md border border-goldenrod/35 border-l-4 border-l-goldenrod bg-goldenrod-soft/75 px-3.5 py-1.5 font-mono text-xs font-bold text-goldenrod">
          <Sparkles className="h-3.5 w-3.5 shrink-0" />
          <span>{profile.roleTitle}</span>
        </div>

        <h1 className="font-sans text-4xl leading-[1.08] font-extrabold tracking-tight text-ink sm:text-5xl lg:text-6xl">
          {profile.heroHeadlinePrefix}{" "}
          <span className="block text-brand-purple">{profile.fullName}</span>
        </h1>

        <p className="font-body max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
          {profile.heroTagline}
        </p>

        <div className="flex flex-wrap items-center gap-3.5 pt-2">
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

        {/* Feature Badges on Mobile/Tablet (stacked neatly below CTAs) */}
        {profile.heroBadges.length > 0 && (
          <div className="grid gap-3 pt-2 sm:grid-cols-2 lg:hidden">
            {profile.heroBadges.map((badge) => (
              <div
                key={badge.title}
                className={`glass-panel rounded-xl border-l-4 px-4 py-3 ${
                  badgeAccentMap[badge.accent]
                }`}
              >
                <p className="font-sans text-xs font-extrabold text-ink">
                  {badge.title}
                </p>
                <p className="font-mono text-[11px] font-bold">
                  {badge.subtitle}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right Column: Portrait & Interactive Slideshow */}
      <div className="relative mx-auto w-full max-w-md lg:col-span-5">
        {/* Decorative Goldenrod & Purple Backdrops */}
        <div
          aria-hidden="true"
          className="absolute -inset-4 -z-10 rounded-3xl bg-gradient-to-tr from-goldenrod/40 via-goldenrod/20 to-brand-purple/25 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="absolute -top-3 -right-3 -z-10 h-full w-full rounded-2xl bg-goldenrod/85 dark:bg-goldenrod/70"
        />

        <HeroMediaSlideshow profile={profile} />

        {/* Floating Desktop Feature Badges */}
        {profile.heroBadges[0] && (
          <div
            className={`glass-panel absolute top-14 -right-6 z-20 hidden max-w-[205px] rounded-xl border-l-4 px-4 py-2.5 lg:block ${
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
    </section>
  );
}