import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, ExternalLink } from "lucide-react";
import { getProjectBySlug, getPublishedProjectSlugs } from "@/lib/queries";
import { Navbar } from "@/components/site/navbar";
import { MediaFrame } from "@/components/ui/media-frame";
import { PhotoEnsemble } from "@/components/ui/photo-ensemble";
import { GitHubIcon } from "@/components/ui/brand-icons";

export async function generateStaticParams() {
  return getPublishedProjectSlugs();
}

async function ProjectContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { profile, project } = await getProjectBySlug(slug);

  if (!project) notFound();

  return (
    <div className="bg-ambient-mesh min-h-screen text-ink">
      <Navbar
        monogram={profile?.brandMonogram ?? "ADOR"}
        availabilityText={profile?.availabilityText ?? "OPEN TO WORK"}
        isAvailable={profile?.isAvailable ?? true}
      />

      <main className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6 lg:py-16">
        <Link
          href="/#showcase"
          className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-ink-muted transition hover:text-brand-purple"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Projects Folder
        </Link>

        {/* Project Header Card */}
        <section className="glass-panel space-y-6 rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap gap-2">
            {project.techStack.map((tech) => (
              <span
                key={tech}
                className="rounded-full bg-brand-purple/15 px-3 py-1 font-mono text-xs font-bold text-brand-purple"
              >
                {tech}
              </span>
            ))}
          </div>

          <h1 className="font-sans text-3xl font-extrabold tracking-tight sm:text-5xl">
            {project.title}
          </h1>

          <p className="font-body text-base leading-relaxed text-ink-muted sm:text-lg">
            {project.summary}
          </p>

          <div className="flex flex-wrap gap-3">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-brand-purple px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-purple-hover"
              >
                Live Preview <ExternalLink className="h-4 w-4" />
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="glass-panel inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-ink transition hover:border-goldenrod"
              >
                <GitHubIcon className="h-4 w-4 text-goldenrod" />
                Source Code
              </a>
            )}
          </div>

          <MediaFrame
            src={project.coverUrl}
            alt={project.title}
            mediaType={project.coverType}
            priority
            placeholderLabel="Cover screenshot — upload in /admin"
          />
        </section>

        {/* Core Features Breakdown */}
        {project.keyFeatures.length > 0 && (
          <section className="glass-panel space-y-4 rounded-3xl p-6 sm:p-8">
            <h2 className="font-sans text-2xl font-extrabold">
              Key System Features
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {project.keyFeatures.map((feat) => (
                <li
                  key={feat}
                  className="flex items-start gap-2.5 rounded-2xl border border-border-subtle/70 bg-canvas/60 p-4 font-body text-sm text-ink"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-goldenrod" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Supporting Photo Ensemble with Captions */}
        {project.mediaGallery.length > 0 && (
          <section className="space-y-4">
            <PhotoEnsemble
              items={project.mediaGallery}
              title="Project Walkthrough & Context Gallery"
            />
          </section>
        )}
      </main>
    </div>
  );
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="bg-ambient-mesh flex min-h-screen items-center justify-center p-8">
          <div className="glass-panel rounded-3xl px-8 py-6 font-mono text-xs font-bold text-ink-muted">
            Loading project case study...
          </div>
        </main>
      }
    >
      <ProjectContent params={params} />
    </Suspense>
  );
}