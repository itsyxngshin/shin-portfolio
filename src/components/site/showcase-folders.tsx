import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Clock,
  ExternalLink,
  FolderGit2,
  Images,
  MapPin,
} from "lucide-react";

import { GitHubIcon } from "@/components/ui/brand-icons";

import type {
  AchievementItem,
  EngagementItem,
  PostItem,
  ProjectItem,
} from "@/db/schema";
import { FolderTabs, type FolderTabItem } from "@/components/ui/folder-tabs";
import { MediaFrame } from "@/components/ui/media-frame";
import { PhotoEnsemble } from "@/components/ui/photo-ensemble";

interface ShowcaseFoldersProps {
  projects: ProjectItem[];
  posts: PostItem[];
  engagements: EngagementItem[];
  achievements: AchievementItem[];
}

export function ShowcaseFolders({
  projects,
  posts,
  engagements,
  achievements,
}: ShowcaseFoldersProps) {
  const tabs: FolderTabItem[] = [
    {
      id: "projects",
      index: "01",
      label: `Projects (${projects.length})`,
      accent: "purple",
      icon: <FolderGit2 className="h-4 w-4" />,
      content: (
        <div className="grid gap-6 md:grid-cols-2">
          {projects.map((project) => {
            const detailHref = `/projects/${project.slug}`;
            const galleryCount = project.mediaGallery?.length ?? 0;

            return (
              <article
                key={project.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border-subtle/80 bg-canvas/70 p-4 transition hover:border-brand-purple/50"
              >
                <Link
                  href={detailHref}
                  aria-label={`View ${project.title} case study`}
                  className="block"
                >
                  <MediaFrame
                    src={project.coverUrl}
                    alt={project.title}
                    mediaType={project.coverType}
                    placeholderLabel="Project screenshot / demo video"
                  />
                </Link>

                <div className="mt-4 flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-sans text-lg font-extrabold text-ink">
                      <Link
                        href={detailHref}
                        className="transition-colors hover:text-brand-purple"
                      >
                        {project.title}
                      </Link>
                    </h3>

                    {galleryCount > 0 && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-goldenrod-soft px-2 py-0.5 font-mono text-[10px] font-bold text-goldenrod">
                        <Images className="h-3 w-3" />
                        {galleryCount}
                      </span>
                    )}
                  </div>

                  <p className="mt-1.5 text-sm text-ink-muted">
                    {project.summary}
                  </p>

                  {project.keyFeatures.length > 0 && (
                    <ul className="mt-3 space-y-1 text-xs text-ink-muted">
                      {project.keyFeatures.slice(0, 3).map((item) => (
                        <li key={item} className="flex items-start gap-1.5">
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-goldenrod" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full bg-brand-purple/10 px-2.5 py-0.5 font-mono text-[11px] font-bold text-brand-purple"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle/60 pt-3 text-xs font-bold">
                    <Link
                      href={detailHref}
                      className="inline-flex items-center gap-1 text-brand-purple transition hover:gap-1.5 hover:underline"
                    >
                      View Case Study
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>

                    <div className="flex items-center gap-3">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-ink-muted transition hover:text-goldenrod"
                        >
                          Live Demo <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {project.repoUrl && (
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-ink-muted transition hover:text-ink"
                        >
                          Source <GitHubIcon className="h-3.5 w-3.5"/>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ),
    },
    {
      id: "blog",
      index: "02",
      label: `Blog (${posts.length})`,
      accent: "goldenrod",
      icon: <BookOpen className="h-4 w-4" />,
      content: (
        <div className="grid gap-4 md:grid-cols-2">
          {posts.map((post) => (
            <article
              key={post.id}
              className="flex flex-col justify-between rounded-2xl border border-border-subtle/80 bg-canvas/70 p-5 transition hover:border-goldenrod"
            >
              <div>
                <div className="flex items-center gap-2 font-mono text-[11px] text-ink-muted">
                  <Clock className="h-3.5 w-3.5 text-goldenrod" />
                  <span>{post.readingTimeMin} min read</span>
                </div>
                <h3 className="mt-2 font-sans text-lg font-extrabold text-ink">
                  {post.title}
                </h3>
                <p className="mt-2 text-sm text-ink-muted">{post.excerpt}</p>
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-goldenrod-soft px-2.5 py-0.5 font-mono text-[11px] font-bold text-goldenrod"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      ),
    },
    {
      id: "engagements",
      index: "03",
      label: `Engagements (${engagements.length})`,
      accent: "mint",
      icon: <Briefcase className="h-4 w-4" />,
      content: (
        <div className="space-y-4">
          {engagements.map((item) => (
            <article
              key={item.id}
              className="space-y-4 rounded-2xl border border-border-subtle/80 bg-canvas/70 p-5 transition hover:border-accent-mint/50"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-accent-mint">
                    <span className="font-bold">{item.role}</span>
                    <span>•</span>
                    <span>{item.organization}</span>
                  </div>
                  <h3 className="font-sans text-lg font-extrabold text-ink">
                    {item.title}
                  </h3>
                  <p className="text-sm text-ink-muted">{item.description}</p>
                  {item.proofUrl && (
                    <a
                      href={item.proofUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 pt-1 font-mono text-xs font-bold text-brand-purple hover:underline"
                    >
                      View Coverage / Recording
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>

                <div className="shrink-0 space-y-1 font-mono text-xs text-ink-muted sm:text-right">
                  <p className="font-bold text-ink">{item.eventDate}</p>
                  <p className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-accent-mint" />
                    {item.location}
                  </p>
                </div>
              </div>

              {item.mediaGallery && item.mediaGallery.length > 0 && (
                <div className="border-t border-border-subtle/60 pt-4">
                  <PhotoEnsemble
                    compact
                    items={item.mediaGallery}
                    title="Event Photos"
                  />
                </div>
              )}
            </article>
          ))}
        </div>
      ),
    },
    {
      id: "achievements",
      index: "04",
      label: `Achievements (${achievements.length})`,
      accent: "coral",
      icon: <Award className="h-4 w-4" />,
      content: (
        <div className="grid gap-4 sm:grid-cols-2">
          {achievements.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-border-subtle/80 bg-canvas/70 p-5 transition hover:border-accent-coral/60"
            >
              <div>
                <div className="flex items-center justify-between font-mono text-[11px] font-bold">
                  <span className="rounded-full bg-accent-coral/15 px-2.5 py-0.5 text-accent-coral">
                    {item.category}
                  </span>
                  <span className="text-ink-muted">{item.dateEarned}</span>
                </div>
                <h3 className="mt-3 font-sans text-base font-extrabold text-ink">
                  {item.title}
                </h3>
                <p className="mt-1 text-sm text-ink-muted">{item.issuer}</p>

                {item.credentialUrl && (
                  <a
                    href={item.credentialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-1 font-mono text-xs font-bold text-brand-purple hover:underline"
                  >
                    View Reference / Credential
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>

              {item.mediaGallery && item.mediaGallery.length > 0 && (
                <div className="border-t border-border-subtle/60 pt-4">
                  <PhotoEnsemble
                    compact
                    items={item.mediaGallery}
                    title="Event Photos"
                  />
                </div>
              )}
            </article>
          ))}
        </div>
      ),
    },
  ];

  return (
    <section
      id="showcase"
      className="mx-auto flex w-full max-w-6xl flex-col items-center px-4 py-20 sm:px-6"
    >
      <div className="mb-10 text-center">
        <span className="font-mono text-xs font-bold tracking-widest text-brand-purple uppercase">
          Interactive Archive
        </span>
        <h2 className="mt-2 font-sans text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Flip Through My Work
        </h2>
      </div>

      <FolderTabs tabs={tabs} />
    </section>
  );
}