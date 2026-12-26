import { ArrowUpRight, Download, Sparkles } from "lucide-react";
import type { SiteProfile } from "@/db/schema";
import { MediaFrame } from "@/components/ui/media-frame";

const badgeAccentMap = {
    purple: "border-brand-purple/30 text-brand-purple",
    goldenrod: "border-goldenrod/40 text-goldenrod",
    mint: "border-accent-mint/35 text-accent-mint",
    coral: "border-accent-coral/35 text-accent-coral",
};

export function HeroSection({ profile }: { profile: SiteProfile }) {
    return (
        <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pt-10 pb-16 sm:px-6 lg:grid-cols-12 lg:pt-14 lg:pb-24">
            {/* Left Column: Copy & CTAs */}
            <div className="space-y-6 lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-goldenrod/35 bg-goldenrod-soft/70 px-3.5 py-1.5 font-mono text-xs font-bold text-goldenrod">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{profile.roleTitle}</span>
                </div>

                <h1 className="font-sans text-4xl leading-[1.08] font-extrabold tracking-tight text-ink sm:text-5xl lg:text-6xl">
                    {profile.heroHeadlinePrefix}{" "}
                    <span className="block text-brand-purple">{profile.fullName}</span>
                </h1>

                <p className="font-body max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
                    {profile.heroTagline}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                    <a
                        href="#contact"
                        className="inline-flex items-center gap-2 rounded-full bg-brand-purple px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-purple/25 transition hover:-translate-y-0.5 hover:bg-brand-purple-hover"
                    >
                        Get in touch
                        <ArrowUpRight className="h-4 w-4" />
                    </a>

                    {profile.cvUrl && (
                        <a
                            href={profile.cvUrl}
                            target={profile.cvUrl.startsWith("http") ? "_blank" : undefined}
                            rel="noreferrer"
                            className="glass-panel inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold text-ink transition hover:-translate-y-0.5 hover:border-goldenrod"
                        >
                            <Download className="h-4 w-4 text-goldenrod" />
                            Download CV
                        </a>
                    )}
                </div>
            </div>

            {/* Right Column: Portrait / Media Stage with Upbeat Goldenrod Blob */}
            <div className="relative mx-auto w-full max-w-md lg:col-span-5">
                {/* Decorative Goldenrod & Purple Organic Shapes */}
                <div
                    aria-hidden="true"
                    className="absolute -inset-4 -z-10 rounded-[2.5rem] bg-gradient-to-tr from-goldenrod/45 via-goldenrod/25 to-brand-purple/30 blur-2xl"
                />
                <div
                    aria-hidden="true"
                    className="absolute -top-3 -right-3 -z-10 h-full w-full rounded-[2rem] bg-goldenrod/85 dark:bg-goldenrod/75"
                />

                {/* Main Glass Media Frame */}
                <div className="glass-panel rounded-[2rem] p-3">
                    <MediaFrame
                        src={profile.portraitUrl}
                        alt={`${profile.fullName} portrait`}
                        mediaType={profile.portraitType}
                        aspectClassName="aspect-[4/5]"
                        priority
                        placeholderLabel="Upload portrait or intro clip in /admin"
                    />
                </div>

                {/* Floating CMS Feature Badges */}
                {profile.heroBadges[0] && (
                    <div
                        className={`glass-panel absolute -right-3 top-8 max-w-[190px] rounded-2xl border px-4 py-2.5 sm:-right-6 ${badgeAccentMap[profile.heroBadges[0].accent]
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
                        className={`glass-panel absolute -bottom-4 -left-3 max-w-[200px] rounded-2xl border px-4 py-2.5 sm:-left-6 ${badgeAccentMap[profile.heroBadges[1].accent]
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