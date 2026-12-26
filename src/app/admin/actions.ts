"use server";

import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import {
  clearAdminSession,
  createAdminSession,
  requireAdmin,
  verifyPassword,
} from "@/lib/auth";
import { db } from "@/db";
import {
  achievements,
  engagements,
  features,
  posts,
  projects,
  siteProfile,
  type MediaGalleryItem,
} from "@/db/schema";

/* --- Utilities --- */
function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function parseList(raw: FormDataEntryValue | null) {
  return String(raw || "")
    .split(/\r?\n|,/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseLines(raw: FormDataEntryValue | null) {
  return String(raw || "")
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseGallery(raw: FormDataEntryValue | null): MediaGalleryItem[] {
  try {
    const parsed = JSON.parse(String(raw || "[]"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/* --- Auth --- */
export async function loginAction(
  _prev: { error?: string } | null,
  formData: FormData
) {
  const password = String(formData.get("password") || "");
  if (!verifyPassword(password)) {
    return { error: "Invalid admin password." };
  }
  await createAdminSession();
  redirect("/admin");
}

export async function logoutAction() {
  await clearAdminSession();
  redirect("/admin");
}

/* --- 1. Site Profile --- */
export async function updateProfileAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));

  await db
    .update(siteProfile)
    .set({
      brandMonogram: String(formData.get("brandMonogram") || "ADOR"),
      fullName: String(formData.get("fullName") || ""),
      roleTitle: String(formData.get("roleTitle") || ""),
      heroHeadlinePrefix: String(formData.get("heroHeadlinePrefix") || "Hi, I am"),
      heroTagline: String(formData.get("heroTagline") || ""),
      aboutSummary: String(formData.get("aboutSummary") || ""),
      availabilityText: String(formData.get("availabilityText") || ""),
      isAvailable: formData.get("isAvailable") === "on",
      portraitUrl: String(formData.get("portraitUrl") || "") || null,
      cvUrl: String(formData.get("cvUrl") || "") || null,
      socialLinks: {
        github: String(formData.get("github") || "") || undefined,
        linkedin: String(formData.get("linkedin") || "") || undefined,
        email: String(formData.get("email") || "") || undefined,
      },
      updatedAt: new Date(),
    })
    .where(eq(siteProfile.id, id));

  updateTag("portfolio");
  updateTag("landing");
}

/* --- 2. Projects --- */
export async function saveProjectAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id") || 0);
  const title = String(formData.get("title") || "").trim();
  const slug = slugify(String(formData.get("slug") || title));

  const payload = {
    title,
    slug,
    summary: String(formData.get("summary") || ""),
    techStack: parseList(formData.get("techStack")),
    keyFeatures: parseLines(formData.get("keyFeatures")),
    coverUrl: String(formData.get("coverUrl") || "") || null,
    repoUrl: String(formData.get("repoUrl") || "") || null,
    liveUrl: String(formData.get("liveUrl") || "") || null,
    mediaGallery: parseGallery(formData.get("mediaGallery")),
    featured: formData.get("featured") === "on",
    status: (formData.get("status") === "draft" ? "draft" : "published") as
      | "draft"
      | "published",
  };

  if (id > 0) {
    await db.update(projects).set(payload).where(eq(projects.id, id));
  } else {
    await db.insert(projects).values(payload);
  }

  updateTag("portfolio");
  updateTag("projects");
  updateTag(`project-${slug}`);
}

export async function deleteProjectAction(id: number) {
  await requireAdmin();
  await db.delete(projects).where(eq(projects.id, id));
  updateTag("portfolio");
  updateTag("projects");
}

/* --- 3. Blog Posts --- */
export async function savePostAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id") || 0);
  const title = String(formData.get("title") || "").trim();
  const slug = slugify(String(formData.get("slug") || title));
  const status = (formData.get("status") === "draft" ? "draft" : "published") as
    | "draft"
    | "published";
  const contentMd = String(formData.get("contentMd") || "");
  const wordCount = contentMd.trim().split(/\s+/).filter(Boolean).length;
  const readingTimeMin = Math.max(
    1,
    Number(formData.get("readingTimeMin")) || Math.ceil(wordCount / 200)
  );

  const payload = {
    title,
    slug,
    excerpt: String(formData.get("excerpt") || ""),
    contentMd,
    tags: parseList(formData.get("tags")),
    coverUrl: String(formData.get("coverUrl") || "") || null,
    mediaGallery: parseGallery(formData.get("mediaGallery")),
    readingTimeMin,
    status,
    publishedAt: status === "published" ? new Date() : null,
  };

  if (id > 0) {
    await db.update(posts).set(payload).where(eq(posts.id, id));
  } else {
    await db.insert(posts).values(payload);
  }

  updateTag("portfolio");
  updateTag("posts");
  updateTag(`post-${slug}`);
}

export async function deletePostAction(id: number) {
  await requireAdmin();
  await db.delete(posts).where(eq(posts.id, id));
  updateTag("portfolio");
  updateTag("posts");
}

/* --- 4. Features Page Items --- */
export async function saveFeatureAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id") || 0);
  const title = String(formData.get("title") || "").trim();
  const slug = slugify(String(formData.get("slug") || title));

  const payload = {
    title,
    slug,
    category: (String(formData.get("category") || "spotlight") as
      | "press"
      | "spotlight"
      | "talk"
      | "case-study"),
    publication: String(formData.get("publication") || ""),
    publishedLabel: String(formData.get("publishedLabel") || ""),
    summary: String(formData.get("summary") || ""),
    highlights: parseLines(formData.get("highlights")),
    externalUrl: String(formData.get("externalUrl") || "") || null,
    externalLabel: String(formData.get("externalLabel") || "View Feature"),
    mediaGallery: parseGallery(formData.get("mediaGallery")),
    status: (formData.get("status") === "draft" ? "draft" : "published") as
      | "draft"
      | "published",
  };

  if (id > 0) {
    await db.update(features).set(payload).where(eq(features.id, id));
  } else {
    await db.insert(features).values(payload);
  }

  updateTag("portfolio");
  updateTag("features");
}

export async function deleteFeatureAction(id: number) {
  await requireAdmin();
  await db.delete(features).where(eq(features.id, id));
  updateTag("portfolio");
  updateTag("features");
}

/* --- 5. Engagements --- */
export async function saveEngagementAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id") || 0);

  const payload = {
    title: String(formData.get("title") || ""),
    organization: String(formData.get("organization") || ""),
    role: String(formData.get("role") || ""),
    eventDate: String(formData.get("eventDate") || ""),
    location: String(formData.get("location") || "Remote"),
    description: String(formData.get("description") || ""),
    proofUrl: String(formData.get("proofUrl") || "") || null,
    mediaGallery: parseGallery(formData.get("mediaGallery")),
  };

  if (id > 0) {
    await db.update(engagements).set(payload).where(eq(engagements.id, id));
  } else {
    await db.insert(engagements).values(payload);
  }

  updateTag("portfolio");
  updateTag("landing");
}

export async function deleteEngagementAction(id: number) {
  await requireAdmin();
  await db.delete(engagements).where(eq(engagements.id, id));
  updateTag("portfolio");
  updateTag("landing");
}

/* --- 6. Achievements --- */
export async function saveAchievementAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id") || 0);

  const payload = {
    title: String(formData.get("title") || ""),
    issuer: String(formData.get("issuer") || ""),
    dateEarned: String(formData.get("dateEarned") || ""),
    category: String(formData.get("category") || "Achievement"),
    credentialUrl: String(formData.get("credentialUrl") || "") || null,
    mediaGallery: parseGallery(formData.get("mediaGallery")),
  };

  if (id > 0) {
    await db.update(achievements).set(payload).where(eq(achievements.id, id));
  } else {
    await db.insert(achievements).values(payload);
  }

  updateTag("portfolio");
  updateTag("landing");
}

export async function deleteAchievementAction(id: number) {
  await requireAdmin();
  await db.delete(achievements).where(eq(achievements.id, id));
  updateTag("portfolio");
  updateTag("landing");
}