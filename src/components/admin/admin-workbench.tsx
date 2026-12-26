"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  Briefcase,
  ExternalLink,
  FolderGit2,
  Building2,
  LogOut,
  Plus,
  Save,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";

import type {
  AchievementItem,
  EngagementItem,
  FeatureItem,
  MediaAssetItem,
  PostItem,
  ProjectItem,
  SiteProfile,
  AffiliationItem
} from "@/db/schema";

import {
  deleteAchievementAction,
  deleteEngagementAction,
  deleteFeatureAction,
  deletePostAction,
  deleteProjectAction,
  logoutAction,
  saveAchievementAction,
  saveEngagementAction,
  saveFeatureAction,
  savePostAction,
  saveProjectAction,
  updateProfileAction,
  saveAffiliationAction, 
  deleteAffiliationAction,
} from "@/app/admin/actions";

import { PhotoEnsembleEditor } from "@/components/admin/photo-ensemble-editor";
import { ThemeToggle } from "@/components/theme-toggle";
import { MediaFieldInput } from "@/components/admin/media-field-input";

type SectionKey =
  | "profile"
  | "projects"
  | "posts"
  | "features"
  | "engagements"
  | "achievements"
  | "affiliations";


const inputCls =
  "w-full rounded-lg border border-border-subtle bg-canvas px-3 py-2 text-sm text-ink focus:border-brand-purple focus:outline-none";
const labelCls =
  "block font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted mb-1";

interface AdminWorkbenchProps {
  profile: SiteProfile | null;
  projects: ProjectItem[];
  posts: PostItem[];
  features: FeatureItem[];
  engagements: EngagementItem[];
  achievements: AchievementItem[];
  mediaAssets: MediaAssetItem[];
  affiliations: AffiliationItem[];
}

export function AdminWorkbench({
  profile,
  projects,
  posts,
  features,
  engagements,
  achievements,
  affiliations,
  mediaAssets,
}: AdminWorkbenchProps) {
  const [section, setSection] = useState<SectionKey>("posts");
  const [editingId, setEditingId] = useState<number | "new" | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function runAction(fn: () => Promise<void>, message: string) {
    setStatusMsg(null);
    startTransition(async () => {
      await fn();
      setStatusMsg(message);
      setEditingId(null);
    });
  }

  const tabs: { key: SectionKey; label: string; count?: number; icon: React.ReactNode }[] = [
    { key: "profile", label: "Profile", icon: <User className="h-4 w-4" /> },
    { key: "projects", label: "Projects", count: projects.length, icon: <FolderGit2 className="h-4 w-4" /> },
    { key: "posts", label: "Blog", count: posts.length, icon: <BookOpen className="h-4 w-4" /> },
    { key: "features", label: "Features", count: features.length, icon: <Sparkles className="h-4 w-4" /> },
    { key: "engagements", label: "Engagements", count: engagements.length, icon: <Briefcase className="h-4 w-4" /> },
    { key: "achievements", label: "Achievements", count: achievements.length, icon: <Award className="h-4 w-4" /> },
    {
      key: "affiliations",
      label: "Affiliations",
      count: affiliations.length,
      icon: <Building2 className="h-4 w-4" />,
    },

  ];

  const editingProject =
    typeof editingId === "number"
      ? projects.find((p) => p.id === editingId)
      : null;
  const editingPost =
    typeof editingId === "number" ? posts.find((p) => p.id === editingId) : null;
  const editingFeature =
    typeof editingId === "number"
      ? features.find((f) => f.id === editingId)
      : null;
  const editingEngagement =
    typeof editingId === "number"
      ? engagements.find((e) => e.id === editingId)
      : null;
  const editingAchievement =
    typeof editingId === "number"
      ? achievements.find((a) => a.id === editingId)
      : null;
  const editingAffiliation = typeof editingId === "number" ? affiliations.find((a) => a.id === editingId) : null;

  return (
    <div className="bg-ambient-mesh min-h-screen px-3 py-6 text-ink sm:px-6">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Top Bar */}
        <header className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-xl px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="rounded-md bg-goldenrod px-2.5 py-1 font-mono text-xs font-bold text-zinc-950">
              CMS
            </span>
            <h1 className="font-sans text-lg font-extrabold sm:text-xl">
              Portfolio Command Deck
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3 py-2 font-mono text-xs font-bold text-ink hover:border-brand-purple"
            >
              View Site <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <ThemeToggle />
            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-accent-coral/40 bg-accent-coral/10 px-3 py-2 font-mono text-xs font-bold text-accent-coral hover:bg-accent-coral/20"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </form>
          </div>
        </header>

        {/* Swipeable Section Tabs */}
        <nav className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {tabs.map((tab) => {
            const active = section === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setSection(tab.key);
                  setEditingId(null);
                  setStatusMsg(null);
                }}
                className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-bold transition ${
                  active
                    ? "border-brand-purple bg-brand-purple text-white"
                    : "glass-panel border-border-subtle text-ink-muted hover:text-ink"
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {typeof tab.count === "number" && (
                  <span className="font-mono text-xs opacity-80">
                    ({tab.count})
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {statusMsg && (
          <div className="rounded-lg border border-accent-mint/40 bg-accent-mint/15 px-4 py-2.5 font-mono text-xs font-bold text-accent-mint">
            ✓ {statusMsg} — public cache refreshed instantly.
          </div>
        )}

        {/* Main Workspace Card */}
        <div className="glass-panel rounded-2xl p-5 sm:p-7">
          {/* 1. PROFILE EDITOR */}
          {section === "profile" && profile && (
            <form
              action={(fd) =>
                runAction(() => updateProfileAction(fd), "Profile updated")
              }
              className="space-y-4"
            >
              <input type="hidden" name="id" value={profile.id} />
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Full Name</label>
                  <input name="fullName" defaultValue={profile.fullName} className={inputCls} required />
                </div>
                <div>
                  <label className={labelCls}>Monogram</label>
                  <input name="brandMonogram" defaultValue={profile.brandMonogram} className={inputCls} required />
                </div>
                <div>
                  <label className={labelCls}>Role Title</label>
                  <input name="roleTitle" defaultValue={profile.roleTitle} className={inputCls} required />
                </div>
                <div>
                  <label className={labelCls}>Availability Banner</label>
                  <input name="availabilityText" defaultValue={profile.availabilityText} className={inputCls} />
                </div>
                <MediaFieldInput
                  name="portraitUrl"
                  label="Primary Profile Photo (Slide 01)"
                  folder="profile"
                  defaultValue={profile.portraitUrl}
                  accept="image/*,video/*"
                  filterType="visual"
                  mediaAssets={mediaAssets}
                />
                <MediaFieldInput
                  name="cvUrl"
                  label="CV / Resume File (PDF or Link)"
                  folder="profile"
                  defaultValue={profile.cvUrl}
                  accept="application/pdf"
                  filterType="document"
                  placeholder="Upload PDF or paste Drive/CV link"
                  mediaAssets={mediaAssets}
                />
              </div>

              <div>
                <label className={labelCls}>Hero Tagline</label>
                <textarea name="heroTagline" rows={2} defaultValue={profile.heroTagline} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>About Me Summary</label>
                <textarea name="aboutSummary" rows={4} defaultValue={profile.aboutSummary} className={inputCls} />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className={labelCls}>GitHub URL</label>
                  <input name="github" defaultValue={profile.socialLinks.github ?? ""} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>LinkedIn URL</label>
                  <input name="linkedin" defaultValue={profile.socialLinks.linkedin ?? ""} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Email (mailto:...)</label>
                  <input name="email" defaultValue={profile.socialLinks.email ?? ""} className={inputCls} />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 font-mono text-xs font-bold text-ink">
                <input type="checkbox" name="isAvailable" defaultChecked={profile.isAvailable} />
                Show Availability Indicator on Navbar
              </label>

              <div className="space-y-1.5">
                <label className={labelCls}>
                  Landing Page Slideshow Photos (Auto-Cycles After Profile Photo)
                </label>
                <PhotoEnsembleEditor
                  name="heroSlides"
                  folder="profile"
                  initialItems={profile.heroSlides ?? []}
                  mediaAssets={mediaAssets}
                />
              </div>

              <div>
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-brand-purple px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-purple-hover disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  {isPending ? "Saving..." : "Save Profile"}
                </button>
              </div>
            </form>
          )}

          {/* 2. PROJECTS MANAGER */}
          {section === "projects" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-sans text-xl font-extrabold">Projects</h2>
                <button
                  type="button"
                  onClick={() => setEditingId(editingId === "new" ? null : "new")}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-brand-purple px-3.5 py-2 font-mono text-xs font-bold text-white"
                >
                  <Plus className="h-4 w-4" /> New Project
                </button>
              </div>

              {editingId !== null && (
                <form
                  key={String(editingId)}
                  action={(fd) =>
                    runAction(() => saveProjectAction(fd), "Project saved")
                  }
                  className="space-y-4 rounded-xl border border-brand-purple/30 bg-surface/50 p-4 sm:p-5"
                >
                  <input type="hidden" name="id" value={editingProject?.id ?? ""} />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>Title</label>
                      <input name="title" defaultValue={editingProject?.title ?? ""} className={inputCls} required />
                    </div>
                    <div>
                      <label className={labelCls}>Slug (auto if blank)</label>
                      <input name="slug" defaultValue={editingProject?.slug ?? ""} className={inputCls} />
                    </div>
                    <MediaFieldInput
                      name="coverUrl"
                      label="Project Cover Image or Short Demo Clip"
                      folder="projects"
                      defaultValue={editingProject?.coverUrl}
                      accept="image/*,video/mp4,video/webm"
                      filterType="visual"
                      placeholder="Upload to Neon, pick from Library, or paste URL"
                      mediaAssets={mediaAssets}
                    />
                    <div>
                      <label className={labelCls}>Status</label>
                      <select name="status" defaultValue={editingProject?.status ?? "published"} className={inputCls}>
                        <option value="published">Published</option>
                        <option value="draft">Draft</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Live Demo URL</label>
                      <input name="liveUrl" defaultValue={editingProject?.liveUrl ?? ""} className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>GitHub Repo URL</label>
                      <input name="repoUrl" defaultValue={editingProject?.repoUrl ?? ""} className={inputCls} />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Summary</label>
                    <textarea name="summary" rows={2} defaultValue={editingProject?.summary ?? ""} className={inputCls} required />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>Tech Stack (comma separated)</label>
                      <input name="techStack" defaultValue={editingProject?.techStack.join(", ") ?? ""} className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Key Features (one per line)</label>
                      <textarea name="keyFeatures" rows={3} defaultValue={editingProject?.keyFeatures.join("\n") ?? ""} className={inputCls} />
                    </div>
                  </div>

                  <PhotoEnsembleEditor
                    folder="projects"
                    initialItems={editingProject?.mediaGallery ?? []}
                  />

                  <div className="flex flex-wrap items-center gap-3">
                    <button type="submit" disabled={isPending} className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-brand-purple px-5 py-2.5 text-sm font-bold text-white">
                      <Save className="h-4 w-4" /> Save Project
                    </button>
                    <button type="button" onClick={() => setEditingId(null)} className="cursor-pointer rounded-lg border border-border-subtle px-4 py-2.5 text-sm font-bold text-ink-muted">
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-2.5">
                {projects.map((p) => (
                  <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-canvas/70 p-4">
                    <div>
                      <p className="font-sans font-extrabold text-ink">{p.title}</p>
                      <p className="font-mono text-xs text-ink-muted">
                        /projects/{p.slug} • {p.status.toUpperCase()} • {p.mediaGallery.length} photos
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setEditingId(p.id)} className="cursor-pointer rounded-lg border border-border-subtle px-3 py-1.5 font-mono text-xs font-bold hover:border-brand-purple">
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => runAction(() => deleteProjectAction(p.id), "Project deleted")}
                        className="cursor-pointer rounded-lg border border-accent-coral/30 px-2.5 py-1.5 text-accent-coral hover:bg-accent-coral/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. BLOG POSTS MANAGER */}
          {section === "posts" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-sans text-xl font-extrabold">Blog Posts</h2>
                <button
                  type="button"
                  onClick={() => setEditingId(editingId === "new" ? null : "new")}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-brand-purple px-3.5 py-2 font-mono text-xs font-bold text-white"
                >
                  <Plus className="h-4 w-4" /> Write Post
                </button>
              </div>

              {editingId !== null && (
                <form
                  key={String(editingId)}
                  action={(fd) =>
                    runAction(() => savePostAction(fd), "Blog post saved")
                  }
                  className="space-y-4 rounded-xl border border-goldenrod/40 bg-surface/50 p-4 sm:p-5"
                >
                  <input type="hidden" name="id" value={editingPost?.id ?? ""} />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>Title</label>
                      <input name="title" defaultValue={editingPost?.title ?? ""} className={inputCls} required />
                    </div>
                    <div>
                      <label className={labelCls}>Slug (auto if blank)</label>
                      <input name="slug" defaultValue={editingPost?.slug ?? ""} className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Tags (comma separated)</label>
                      <input name="tags" defaultValue={editingPost?.tags.join(", ") ?? ""} className={inputCls} />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className={labelCls}>Status</label>
                        <select name="status" defaultValue={editingPost?.status ?? "published"} className={inputCls}>
                          <option value="published">Published</option>
                          <option value="draft">Draft</option>
                        </select>
                      </div>
                      <div>
                        <label className={labelCls}>Min Read</label>
                        <input name="readingTimeMin" type="number" min={1} defaultValue={editingPost?.readingTimeMin ?? 5} className={inputCls} />
                      </div>
                    </div>
                  </div>
                  <MediaFieldInput
                    name="coverUrl"
                    label="Blog Cover Image"
                    folder="blog"
                    defaultValue={editingPost?.coverUrl}
                    accept="image/*"
                    filterType="visual"
                    placeholder="Upload to Neon, pick from Library, or paste URL"
                    mediaAssets={mediaAssets}
                  />
                  <div>
                    <label className={labelCls}>Excerpt</label>
                    <textarea name="excerpt" rows={2} defaultValue={editingPost?.excerpt ?? ""} className={inputCls} required />
                  </div>
                  <div>
                    <label className={labelCls}>Markdown Article Body</label>
                    <textarea
                      name="contentMd"
                      rows={12}
                      defaultValue={editingPost?.contentMd ?? ""}
                      placeholder="## Heading

Write your article in Markdown..."
                      className={`${inputCls} font-mono text-xs leading-relaxed`}
                    />
                  </div>

                  <PhotoEnsembleEditor
                    folder="blog"
                    initialItems={editingPost?.mediaGallery ?? []}
                  />

                  <div className="flex flex-wrap items-center gap-3">
                    <button type="submit" disabled={isPending} className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-brand-purple px-5 py-2.5 text-sm font-bold text-white">
                      <Save className="h-4 w-4" /> Save Post
                    </button>
                    <button type="button" onClick={() => setEditingId(null)} className="cursor-pointer rounded-lg border border-border-subtle px-4 py-2.5 text-sm font-bold text-ink-muted">
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-2.5">
                {posts.map((post) => (
                  <div key={post.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-canvas/70 p-4">
                    <div>
                      <p className="font-sans font-extrabold text-ink">{post.title}</p>
                      <p className="font-mono text-xs text-ink-muted">
                        /blog/{post.slug} • {post.status.toUpperCase()} • {post.readingTimeMin} min
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setEditingId(post.id)} className="cursor-pointer rounded-lg border border-border-subtle px-3 py-1.5 font-mono text-xs font-bold hover:border-goldenrod">
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => runAction(() => deletePostAction(post.id), "Post deleted")}
                        className="cursor-pointer rounded-lg border border-accent-coral/30 px-2.5 py-1.5 text-accent-coral hover:bg-accent-coral/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. FEATURES PAGE MANAGER */}
          {section === "features" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-sans text-xl font-extrabold">Features & Spotlights</h2>
                <button
                  type="button"
                  onClick={() => setEditingId(editingId === "new" ? null : "new")}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-brand-purple px-3.5 py-2 font-mono text-xs font-bold text-white"
                >
                  <Plus className="h-4 w-4" /> Add Feature
                </button>
              </div>

              {editingId !== null && (
                <form
                  key={String(editingId)}
                  action={(fd) =>
                    runAction(() => saveFeatureAction(fd), "Feature saved")
                  }
                  className="space-y-4 rounded-xl border border-brand-purple/30 bg-surface/50 p-4 sm:p-5"
                >
                  <input type="hidden" name="id" value={editingFeature?.id ?? ""} />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>Title</label>
                      <input name="title" defaultValue={editingFeature?.title ?? ""} className={inputCls} required />
                    </div>
                    <div>
                      <label className={labelCls}>Category</label>
                      <select name="category" defaultValue={editingFeature?.category ?? "spotlight"} className={inputCls}>
                        <option value="press">Press & Media</option>
                        <option value="spotlight">Spotlight</option>
                        <option value="talk">Talk / Panel</option>
                        <option value="case-study">Deep Dive</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Publication / Organization</label>
                      <input name="publication" defaultValue={editingFeature?.publication ?? ""} className={inputCls} required />
                    </div>
                    <div>
                      <label className={labelCls}>Date Label</label>
                      <input name="publishedLabel" defaultValue={editingFeature?.publishedLabel ?? ""} className={inputCls} required />
                    </div>
                    <div>
                      <label className={labelCls}>External URL</label>
                      <input name="externalUrl" defaultValue={editingFeature?.externalUrl ?? ""} className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Button Label</label>
                      <input name="externalLabel" defaultValue={editingFeature?.externalLabel ?? "Read Feature"} className={inputCls} />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Summary</label>
                    <textarea name="summary" rows={2} defaultValue={editingFeature?.summary ?? ""} className={inputCls} required />
                  </div>
                  <div>
                    <label className={labelCls}>Highlights (one per line)</label>
                    <textarea name="highlights" rows={3} defaultValue={editingFeature?.highlights.join("\n") ?? ""} className={inputCls} />
                  </div>
                  <PhotoEnsembleEditor
                    folder="features"
                    initialItems={editingFeature?.mediaGallery ?? []}
                  />
                  <div className="flex gap-3">
                    <button type="submit" disabled={isPending} className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-brand-purple px-5 py-2.5 text-sm font-bold text-white">
                      <Save className="h-4 w-4" /> Save Feature
                    </button>
                    <button type="button" onClick={() => setEditingId(null)} className="cursor-pointer rounded-lg border border-border-subtle px-4 py-2.5 text-sm font-bold text-ink-muted">
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-2.5">
                {features.map((f) => (
                  <div key={f.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-canvas/70 p-4">
                    <div>
                      <p className="font-sans font-extrabold text-ink">{f.title}</p>
                      <p className="font-mono text-xs text-ink-muted">
                        {f.category.toUpperCase()} • {f.publication} • {f.mediaGallery.length} photos
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setEditingId(f.id)} className="cursor-pointer rounded-lg border border-border-subtle px-3 py-1.5 font-mono text-xs font-bold hover:border-brand-purple">
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => runAction(() => deleteFeatureAction(f.id), "Feature deleted")}
                        className="cursor-pointer rounded-lg border border-accent-coral/30 px-2.5 py-1.5 text-accent-coral hover:bg-accent-coral/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. ENGAGEMENTS MANAGER */}
          {section === "engagements" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-sans text-xl font-extrabold">Engagements</h2>
                <button
                  type="button"
                  onClick={() => setEditingId(editingId === "new" ? null : "new")}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-brand-purple px-3.5 py-2 font-mono text-xs font-bold text-white"
                >
                  <Plus className="h-4 w-4" /> Add Engagement
                </button>
              </div>

              {editingId !== null && (
                <form
                  key={String(editingId)}
                  action={(fd) =>
                    runAction(() => saveEngagementAction(fd), "Engagement saved")
                  }
                  className="space-y-4 rounded-xl border border-accent-mint/40 bg-surface/50 p-4 sm:p-5"
                >
                  <input type="hidden" name="id" value={editingEngagement?.id ?? ""} />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>Title</label>
                      <input name="title" defaultValue={editingEngagement?.title ?? ""} className={inputCls} required />
                    </div>
                    <div>
                      <label className={labelCls}>Organization</label>
                      <input name="organization" defaultValue={editingEngagement?.organization ?? ""} className={inputCls} required />
                    </div>
                    <div>
                      <label className={labelCls}>Role</label>
                      <input name="role" defaultValue={editingEngagement?.role ?? ""} className={inputCls} required />
                    </div>
                    <div>
                      <label className={labelCls}>Event Date</label>
                      <input name="eventDate" defaultValue={editingEngagement?.eventDate ?? ""} className={inputCls} required />
                    </div>
                    <div>
                      <label className={labelCls}>Location</label>
                      <input name="location" defaultValue={editingEngagement?.location ?? ""} className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Proof / Recording URL</label>
                      <input name="proofUrl" defaultValue={editingEngagement?.proofUrl ?? ""} className={inputCls} />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Description</label>
                    <textarea name="description" rows={3} defaultValue={editingEngagement?.description ?? ""} className={inputCls} required />
                  </div>
                  <PhotoEnsembleEditor
                    folder="engagements"
                    initialItems={editingEngagement?.mediaGallery ?? []}
                  />
                  <div className="flex gap-3">
                    <button type="submit" disabled={isPending} className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-brand-purple px-5 py-2.5 text-sm font-bold text-white">
                      <Save className="h-4 w-4" /> Save Engagement
                    </button>
                    <button type="button" onClick={() => setEditingId(null)} className="cursor-pointer rounded-lg border border-border-subtle px-4 py-2.5 text-sm font-bold text-ink-muted">
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-2.5">
                {engagements.map((item) => (
                  <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-canvas/70 p-4">
                    <div>
                      <p className="font-sans font-extrabold text-ink">{item.title}</p>
                      <p className="font-mono text-xs text-ink-muted">
                        {item.role} • {item.organization} • {item.mediaGallery.length} photos
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setEditingId(item.id)} className="cursor-pointer rounded-lg border border-border-subtle px-3 py-1.5 font-mono text-xs font-bold hover:border-accent-mint">
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => runAction(() => deleteEngagementAction(item.id), "Engagement deleted")}
                        className="cursor-pointer rounded-lg border border-accent-coral/30 px-2.5 py-1.5 text-accent-coral hover:bg-accent-coral/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. ACHIEVEMENTS MANAGER */}
          {section === "achievements" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-sans text-xl font-extrabold">Achievements</h2>
                <button
                  type="button"
                  onClick={() => setEditingId(editingId === "new" ? null : "new")}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-brand-purple px-3.5 py-2 font-mono text-xs font-bold text-white"
                >
                  <Plus className="h-4 w-4" /> Add Achievement
                </button>
              </div>

              {editingId !== null && (
                <form
                  key={String(editingId)}
                  action={(fd) =>
                    runAction(() => saveAchievementAction(fd), "Achievement saved")
                  }
                  className="space-y-4 rounded-xl border border-accent-coral/40 bg-surface/50 p-4 sm:p-5"
                >
                  <input type="hidden" name="id" value={editingAchievement?.id ?? ""} />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>Title</label>
                      <input name="title" defaultValue={editingAchievement?.title ?? ""} className={inputCls} required />
                    </div>
                    <div>
                      <label className={labelCls}>Issuer</label>
                      <input name="issuer" defaultValue={editingAchievement?.issuer ?? ""} className={inputCls} required />
                    </div>
                    <div>
                      <label className={labelCls}>Date Earned</label>
                      <input name="dateEarned" defaultValue={editingAchievement?.dateEarned ?? ""} className={inputCls} required />
                    </div>
                    <div>
                      <label className={labelCls}>Category</label>
                      <input name="category" defaultValue={editingAchievement?.category ?? ""} className={inputCls} />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Reference / Credential URL</label>
                    <input name="credentialUrl" defaultValue={editingAchievement?.credentialUrl ?? ""} className={inputCls} />
                  </div>
                  <PhotoEnsembleEditor
                    folder="achievements"
                    initialItems={editingAchievement?.mediaGallery ?? []}
                  />
                  <div className="flex gap-3">
                    <button type="submit" disabled={isPending} className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-brand-purple px-5 py-2.5 text-sm font-bold text-white">
                      <Save className="h-4 w-4" /> Save Achievement
                    </button>
                    <button type="button" onClick={() => setEditingId(null)} className="cursor-pointer rounded-lg border border-border-subtle px-4 py-2.5 text-sm font-bold text-ink-muted">
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-2.5">
                {achievements.map((item) => (
                  <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-canvas/70 p-4">
                    <div>
                      <p className="font-sans font-extrabold text-ink">{item.title}</p>
                      <p className="font-mono text-xs text-ink-muted">
                        {item.category} • {item.issuer} • {item.mediaGallery.length} photos
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setEditingId(item.id)} className="cursor-pointer rounded-lg border border-border-subtle px-3 py-1.5 font-mono text-xs font-bold hover:border-accent-coral">
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => runAction(() => deleteAchievementAction(item.id), "Achievement deleted")}
                        className="cursor-pointer rounded-lg border border-accent-coral/30 px-2.5 py-1.5 text-accent-coral hover:bg-accent-coral/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        {/* ORGANIZATIONAL AFFILIATIONS MANAGER */}
          {section === "affiliations" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-sans text-xl font-extrabold">
                  Organizational Affiliations
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingId(editingId === "new" ? null : "new")}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-brand-purple px-3.5 py-2 font-mono text-xs font-bold text-white transition hover:bg-brand-purple-hover"
                >
                  <Plus className="h-4 w-4" /> Add Affiliation
                </button>
              </div>

              {editingId !== null && (
                <form
                  key={String(editingId)}
                  action={(fd) =>
                    runAction(
                      () => saveAffiliationAction(fd),
                      "Affiliation saved"
                    )
                  }
                  className="space-y-4 rounded-xl border border-brand-purple/30 bg-surface/50 p-4 sm:p-5"
                >
                  <input
                    type="hidden"
                    name="id"
                    value={editingAffiliation?.id ?? ""}
                  />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>Organization Name</label>
                      <input
                        name="organization"
                        defaultValue={editingAffiliation?.organization ?? ""}
                        className={inputCls}
                        required
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Role / Position</label>
                      <input
                        name="role"
                        defaultValue={editingAffiliation?.role ?? ""}
                        className={inputCls}
                        required
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Period (e.g. 2023 – Present)</label>
                      <input
                        name="period"
                        defaultValue={editingAffiliation?.period ?? ""}
                        className={inputCls}
                        required
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Category</label>
                      <input
                        name="category"
                        defaultValue={editingAffiliation?.category ?? "Youth Advocacy"}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Website URL (Optional)</label>
                      <input
                        name="websiteUrl"
                        defaultValue={editingAffiliation?.websiteUrl ?? ""}
                        className={inputCls}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className={labelCls}>Accent Color</label>
                        <select
                          name="accent"
                          defaultValue={editingAffiliation?.accent ?? "purple"}
                          className={inputCls}
                        >
                          <option value="purple">Purple</option>
                          <option value="goldenrod">Goldenrod</option>
                          <option value="mint">Mint</option>
                          <option value="coral">Coral</option>
                          <option value="sky">Sky</option>
                        </select>
                      </div>
                      <div>
                        <label className={labelCls}>Sort Order</label>
                        <input
                          name="sortOrder"
                          type="number"
                          defaultValue={editingAffiliation?.sortOrder ?? 0}
                          className={inputCls}
                        />
                      </div>
                    </div>
                  </div>

                  <MediaFieldInput
                    name="logoUrl"
                    label="Organization Logo (Optional)"
                    folder="affiliations"
                    defaultValue={editingAffiliation?.logoUrl}
                    accept="image/*"
                    filterType="visual"
                    placeholder="Upload logo to Neon or pick from Library"
                    mediaAssets={mediaAssets}
                  />

                  <div>
                    <label className={labelCls}>Short Description</label>
                    <textarea
                      name="description"
                      rows={2}
                      defaultValue={editingAffiliation?.description ?? ""}
                      className={inputCls}
                    />
                  </div>

                  <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs font-bold text-ink">
                    <input
                      type="checkbox"
                      name="isActive"
                      defaultChecked={editingAffiliation?.isActive ?? true}
                    />
                    Show on Landing Page
                  </label>

                  <div className="flex gap-3">
                    <button
                      type="submit"
                      disabled={isPending}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-brand-purple px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-purple-hover disabled:opacity-60"
                    >
                      <Save className="h-4 w-4" />
                      {isPending ? "Saving..." : "Save Affiliation"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="cursor-pointer rounded-lg border border-border-subtle px-4 py-2.5 text-sm font-bold text-ink-muted hover:text-ink"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-2.5">
                {affiliations.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-canvas/70 p-4"
                  >
                    <div>
                      <p className="font-sans font-extrabold text-ink">
                        {item.organization}
                      </p>
                      <p className="font-mono text-xs text-ink-muted">
                        {item.role} • {item.period} • {item.isActive ? "ACTIVE" : "HIDDEN"}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(item.id)}
                        className="cursor-pointer rounded-lg border border-border-subtle px-3 py-1.5 font-mono text-xs font-bold hover:border-brand-purple"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          runAction(
                            () => deleteAffiliationAction(item.id),
                            "Affiliation deleted"
                          )
                        }
                        aria-label={`Delete ${item.organization}`}
                        className="cursor-pointer rounded-lg border border-accent-coral/30 px-2.5 py-1.5 text-accent-coral hover:bg-accent-coral/10 disabled:opacity-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}