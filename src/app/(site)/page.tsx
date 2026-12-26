import { Mail } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/brand-icons";
import { getLandingPageData } from "@/lib/queries";
import { Navbar } from "@/components/site/navbar";
import { HeroSection } from "@/components/site/hero-section";
import { ServicesBand } from "@/components/site/services-band";
import { ShowcaseFolders } from "@/components/site/showcase-folders";
import { AffiliationsStrip } from "@/components/site/affiliations-strip"

export default async function HomePage() {
    const {
        profile,
        services,
        projects,
        posts,
        engagements,
        affiliations,
        achievements,
    } = await getLandingPageData();

    if (!profile) {
        return (
            <main className="flex min-h-screen items-center justify-center p-8 text-center">
                <div className="glass-panel max-w-md rounded-3xl p-8">
                    <h1 className="font-sans text-2xl font-extrabold">
                        Database Not Seeded Yet
                    </h1>
                    <p className="font-body mt-2 text-sm text-ink-muted">
                        Run <code className="font-mono text-brand-purple">npx tsx src/db/seed.ts</code> in
                        your terminal to populate your Neon CMS tables.
                    </p>
                </div>
            </main>
        );
    }

    return (
        <div className="bg-ambient-mesh min-h-screen text-ink">
            <Navbar
                monogram={profile.brandMonogram}
                availabilityText={profile.availabilityText}
                isAvailable={profile.isAvailable}
            />

            <main>
                <HeroSection profile={profile} />
                <AffiliationsStrip affiliations={affiliations} />
                <ServicesBand profile={profile} services={services} />
                <ShowcaseFolders
                    projects={projects}
                    posts={posts}
                    engagements={engagements}
                    achievements={achievements}
                />
            </main>

            {/* Simple Glassmorphic Contact Footer */}
            <footer id="contact" className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
                <div className="glass-panel flex flex-col items-center justify-between gap-6 rounded-3xl p-8 text-center sm:flex-row sm:text-left">
                    <div>
                        <h2 className="font-sans text-2xl font-extrabold">
                            Let&apos;s build something bright together.
                        </h2>
                        <p className="font-body mt-1 text-sm text-ink-muted">
                            Open for software engineering roles, freelance builds, and tech talks.
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        {profile.socialLinks.email && (
                            <a
                                href={profile.socialLinks.email}
                                className="inline-flex items-center gap-2 rounded-full bg-brand-purple px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-purple-hover"
                            >
                                <Mail className="h-4 w-4" /> Email Me
                            </a>
                        )}
                        {profile.socialLinks.github && (
                            <a
                                href={profile.socialLinks.github}
                                target="_blank"
                                rel="noreferrer"
                                aria-label="GitHub"
                                className="glass-panel inline-flex h-10 w-10 items-center justify-center rounded-full hover:border-goldenrod"
                            >
                                <GitHubIcon className="h-4 w-4"/>
                            </a>
                        )}
                        {profile.socialLinks.linkedin && (
                            <a
                                href={profile.socialLinks.linkedin}
                                target="_blank"
                                rel="noreferrer"
                                aria-label="LinkedIn"
                                className="glass-panel inline-flex h-10 w-10 items-center justify-center rounded-full hover:border-goldenrod"
                            >
                                <LinkedInIcon className="h-4 w-4"/>
                            </a>
                        )}
                    </div>
                </div>
            </footer>
        </div>
    );
}