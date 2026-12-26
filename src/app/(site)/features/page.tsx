import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import { getFeaturesPageData } from "@/lib/queries";
import { Navbar } from "@/components/site/navbar";
import { FeaturesShowcase } from "@/components/site/features-showcase";

export const metadata = {
  title: "Features & Spotlights | Portfolio",
  description:
    "Press mentions, featured software builds, speaking highlights, and photo stories.",
};

export default async function FeaturesPage() {
  const { profile, features } = await getFeaturesPageData();

  return (
    <div className="bg-ambient-mesh min-h-screen text-ink">
      <Navbar
        monogram={profile?.brandMonogram ?? "ADOR"}
        availabilityText={profile?.availabilityText ?? "OPEN TO WORK"}
        isAvailable={profile?.isAvailable ?? true}
      />

      <main className="mx-auto max-w-6xl space-y-10 px-4 py-12 sm:px-6 lg:py-16">
        <div className="space-y-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-ink-muted transition hover:text-brand-purple"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Portfolio
          </Link>

          <div className="inline-flex items-center gap-2 rounded-full border border-goldenrod/35 bg-goldenrod-soft/70 px-3.5 py-1 font-mono text-xs font-bold text-goldenrod">
            <Sparkles className="h-3.5 w-3.5" />
            PRESS • SPOTLIGHTS • VISUAL STORIES
          </div>

          <h1 className="font-sans text-4xl font-extrabold tracking-tight sm:text-5xl">
            Features & <span className="text-brand-purple">Highlights</span>
          </h1>
          <p className="font-body max-w-2xl text-base text-ink-muted sm:text-lg">
            A curated folder of media coverage, speaking engagements, and
            standout software initiatives—paired with captioned photo ensembles
            that tell the story behind each build.
          </p>
        </div>

        <FeaturesShowcase items={features} />
      </main>
    </div>
  );
}