import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";
import { getBlogPostsData } from "@/lib/queries";
import { Navbar } from "@/components/site/navbar";
import { BlogArchive } from "@/components/site/blog-archive";

export const metadata = {
  title: "Engineering Notes & Blog | Portfolio",
  description:
    "Technical write-ups on full-stack systems, offline-first apps, IoT telemetry, and civic tech.",
};

export default async function BlogIndexPage() {
  const { profile, posts } = await getBlogPostsData();

  return (
    <div className="bg-ambient-mesh min-h-screen text-ink">
      <Navbar
        monogram={profile?.brandMonogram ?? "ADOR"}
        availabilityText={profile?.availabilityText ?? "OPEN TO WORK"}
        isAvailable={profile?.isAvailable ?? true}
      />

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:py-14">
        <div className="space-y-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-ink-muted transition hover:text-brand-purple"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>

          <div className="inline-flex items-center gap-2 rounded-md border-l-4 border-goldenrod bg-goldenrod-soft/75 px-3 py-1 font-mono text-xs font-bold text-goldenrod">
            <BookOpen className="h-3.5 w-3.5" />
            DEV LOGS • ARCHITECTURE • FIELD NOTES
          </div>

          <h1 className="font-sans text-3xl font-extrabold tracking-tight sm:text-5xl">
            Blog & <span className="text-brand-purple">Field Notes</span>
          </h1>
          <p className="font-body max-w-2xl text-base text-ink-muted sm:text-lg">
            Deep dives into building offline-first community tools, IoT flood
            telemetry, full-stack web architecture, and responsible AI
            prototyping.
          </p>
        </div>

        <BlogArchive posts={posts} />
      </main>
    </div>
  );
}