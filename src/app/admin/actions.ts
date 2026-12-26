"use server";

import { eq } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { del } from "@vercel/blob";
import {
  clearAdminSession,
  createAdminSession,
  requireAdmin,
  verifyPassword,
} from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { db } from "@/db";
import {
  achievements,
  engagements,
  features,
  mediaAssets,
  posts,
  projects,
  siteProfile,
  affiliations, 
  type MediaGalleryItem,
} from "@/db/schema";

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */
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

function refreshAdminViews() {
  revalidatePath("/admin");
  revalidatePath("/admin/audit-logs");
}

/* -------------------------------------------------------------------------- */
/* Auth Actions                                                               */
/* -------------------------------------------------------------------------- */
export async function loginAction(
  _prev: { error?: string } | null,
  formData: FormData
) {
  const password = String(formData.get("password") || "");
  if (!verifyPassword(password)) {
    await recordAuditLog({
      action: "login_failed",
      entityType: "auth",
      entityLabel: "Admin Login",
      summary: "Failed admin sign-in attempt (invalid password)",
    });
    return { error: "Invalid admin password." };
  }

  await createAdminSession();
  await recordAuditLog({
    action: "login",
    entityType: "auth",
    entityLabel: "Admin Login",
    summary: "Admin signed in to CMS Command Deck",
  });

  redirect("/admin");
}

export async function logoutAction() {
  await recordAuditLog({
    action: "logout",
    entityType: "auth",
    entityLabel: "Admin Logout",
    summary: "Admin signed out of CMS Command Deck",
  });
  await clearAdminSession();
  redirect("/admin");
}

/* -------------------------------------------------------------------------- */
/* 1. Site Profile                                                            */
/* -------------------------------------------------------------------------- */
export async function updateProfileAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const fullName = String(formData.get("fullName") || "").trim();
  const portraitUrl = String(formData.get("portraitUrl") || "").trim() || null;
  const heroSlides = parseGallery(formData.get("heroSlides"));
  const portraitType =
    portraitUrl && /\.(mp4|webm|mov)(\?|$)/i.test(portraitUrl)
      ? "video"
      : "image";

  await db
    .update(siteProfile)
    .set({
      brandMonogram: String(formData.get("brandMonogram") || "ADOR").trim(),
      fullName,
      roleTitle: String(formData.get("roleTitle") || "").trim(),
      heroHeadlinePrefix: String(
        formData.get("heroHeadlinePrefix") || "Hi, I am"
      ).trim(),
      heroTagline: String(formData.get("heroTagline") || "").trim(),
      aboutSummary: String(formData.get("aboutSummary") || "").trim(),
      availabilityText: String(formData.get("availabilityText") || "").trim(),
      isAvailable: formData.get("isAvailable") === "on",
      portraitUrl,
      portraitType,
      heroSlides,
      cvUrl: String(formData.get("cvUrl") || "").trim() || null,
      socialLinks: {
        github: String(formData.get("github") || "").trim() || undefined,
        linkedin: String(formData.get("linkedin") || "").trim() || undefined,
        email: String(formData.get("email") || "").trim() || undefined,
      },
      updatedAt: new Date(),
    })
    .where(eq(siteProfile.id, id));

  await recordAuditLog({
    action: "update",
    entityType: "profile",
    entityId: id,
    entityLabel: fullName || "Site Profile",
    summary: `Updated profile & hero slideshow (${heroSlides.length} extra slide(s))`,
    metadata: {
      hasPortrait: Boolean(portraitUrl),
      heroSlideCount: heroSlides.length,
    },
  });

  updateTag("portfolio");
  updateTag("landing");
  refreshAdminViews();
}

/* -------------------------------------------------------------------------- */
/* 2. Projects                                                                */
/* -------------------------------------------------------------------------- */
export async function saveProjectAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id") || 0);
  const title = String(formData.get("title") || "").trim();
  const slug = slugify(String(formData.get("slug") || title));
  const mediaGallery = parseGallery(formData.get("mediaGallery"));
  const status = (formData.get("status") === "draft" ? "draft" : "published") as
    | "draft"
    | "published";

  const coverUrl = String(formData.get("coverUrl") || "").trim() || null;
  const coverType = (
    coverUrl && /\.(mp4|webm|mov)(\?|$)/i.test(coverUrl) ? "video" : "image"
  ) as "image" | "video";

  const payload = {
    title,
    slug,
    summary: String(formData.get("summary") || "").trim(),
    techStack: parseList(formData.get("techStack")),
    keyFeatures: parseLines(formData.get("keyFeatures")),
    coverUrl,
    coverType,
    repoUrl: String(formData.get("repoUrl") || "").trim() || null,
    liveUrl: String(formData.get("liveUrl") || "").trim() || null,
    mediaGallery,
    featured: formData.get("featured") === "on",
    status,
  };

  let savedId = id;
  if (id > 0) {
    await db.update(projects).set(payload).where(eq(projects.id, id));
  } else {
    const [inserted] = await db
      .insert(projects)
      .values(payload)
      .returning({ id: projects.id });
    savedId = inserted?.id ?? 0;
  }

  await recordAuditLog({
    action: id > 0 ? "update" : "create",
    entityType: "project",
    entityId: savedId,
    entityLabel: title,
    summary: `${id > 0 ? "Updated" : "Created"} project (${status}) with ${mediaGallery.length} gallery frame(s)`,
    metadata: { slug, status, featured: payload.featured, photoCount: mediaGallery.length },
  });

  updateTag("portfolio");
  updateTag("landing");
  updateTag("projects");
  updateTag(`project-${slug}`);
  refreshAdminViews();
}

export async function deleteProjectAction(id: number) {
  await requireAdmin();
  const [existing] = await db
    .select({ id: projects.id, title: projects.title, slug: projects.slug })
    .from(projects)
    .where(eq(projects.id, id))
    .limit(1);

  if (!existing) return;

  await db.delete(projects).where(eq(projects.id, id));

  await recordAuditLog({
    action: "delete",
    entityType: "project",
    entityId: existing.id,
    entityLabel: existing.title,
    summary: `Deleted project "/projects/${existing.slug}"`,
    metadata: { slug: existing.slug },
  });

  updateTag("portfolio");
  updateTag("landing");
  updateTag("projects");
  updateTag(`project-${existing.slug}`);
  refreshAdminViews();
}

/* -------------------------------------------------------------------------- */
/* 3. Blog Posts                                                              */
/* -------------------------------------------------------------------------- */
export async function savePostAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id") || 0);
  const title = String(formData.get("title") || "").trim();
  const slug = slugify(String(formData.get("slug") || title));
  const status = (formData.get("status") === "draft" ? "draft" : "published") as
    | "draft"
    | "published";
  const contentMd = String(formData.get("contentMd") || "");
  const mediaGallery = parseGallery(formData.get("mediaGallery"));
  const wordCount = contentMd.trim().split(/\s+/).filter(Boolean).length;
  const readingTimeMin = Math.max(
    1,
    Number(formData.get("readingTimeMin")) || Math.ceil(wordCount / 200)
  );

  // Preserve original publish timestamp when editing an already-published post
  let publishedAt: Date | null = status === "published" ? new Date() : null;
  if (id > 0 && status === "published") {
    const [existing] = await db
      .select({ publishedAt: posts.publishedAt })
      .from(posts)
      .where(eq(posts.id, id))
      .limit(1);
    if (existing?.publishedAt) {
      publishedAt = existing.publishedAt;
    }
  }

  const payload = {
    title,
    slug,
    excerpt: String(formData.get("excerpt") || "").trim(),
    contentMd,
    tags: parseList(formData.get("tags")),
    coverUrl: String(formData.get("coverUrl") || "").trim() || null,
    mediaGallery,
    readingTimeMin,
    status,
    publishedAt,
  };

  let savedId = id;
  if (id > 0) {
    await db.update(posts).set(payload).where(eq(posts.id, id));
  } else {
    const [inserted] = await db
      .insert(posts)
      .values(payload)
      .returning({ id: posts.id });
    savedId = inserted?.id ?? 0;
  }

  await recordAuditLog({
    action: id > 0 ? "update" : "create",
    entityType: "post",
    entityId: savedId,
    entityLabel: title,
    summary: `${id > 0 ? "Updated" : "Published"} blog post (${status}, ${wordCount} words)`,
    metadata: { slug, status, wordCount, readingTimeMin, photoCount: mediaGallery.length },
  });

  updateTag("portfolio");
  updateTag("landing");
  updateTag("posts");
  updateTag(`post-${slug}`);
  refreshAdminViews();
}

export async function deletePostAction(id: number) {
  await requireAdmin();
  const [existing] = await db
    .select({ id: posts.id, title: posts.title, slug: posts.slug })
    .from(posts)
    .where(eq(posts.id, id))
    .limit(1);

  if (!existing) return;

  await db.delete(posts).where(eq(posts.id, id));

  await recordAuditLog({
    action: "delete",
    entityType: "post",
    entityId: existing.id,
    entityLabel: existing.title,
    summary: `Deleted blog post "/blog/${existing.slug}"`,
    metadata: { slug: existing.slug },
  });

  updateTag("portfolio");
  updateTag("landing");
  updateTag("posts");
  updateTag(`post-${existing.slug}`);
  refreshAdminViews();
}

/* -------------------------------------------------------------------------- */
/* 4. Features Page Items                                                     */
/* -------------------------------------------------------------------------- */
export async function saveFeatureAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id") || 0);
  const title = String(formData.get("title") || "").trim();
  const slug = slugify(String(formData.get("slug") || title));
  const category = String(formData.get("category") || "spotlight") as
    | "press"
    | "spotlight"
    | "talk"
    | "case-study";
  const status = (formData.get("status") === "draft" ? "draft" : "published") as
    | "draft"
    | "published";
  const mediaGallery = parseGallery(formData.get("mediaGallery"));

  const payload = {
    title,
    slug,
    category,
    publication: String(formData.get("publication") || "").trim(),
    publishedLabel: String(formData.get("publishedLabel") || "").trim(),
    summary: String(formData.get("summary") || "").trim(),
    highlights: parseLines(formData.get("highlights")),
    externalUrl: String(formData.get("externalUrl") || "").trim() || null,
    externalLabel:
      String(formData.get("externalLabel") || "View Feature").trim(),
    mediaGallery,
    status,
  };

  let savedId = id;
  if (id > 0) {
    await db.update(features).set(payload).where(eq(features.id, id));
  } else {
    const [inserted] = await db
      .insert(features)
      .values(payload)
      .returning({ id: features.id });
    savedId = inserted?.id ?? 0;
  }

  await recordAuditLog({
    action: id > 0 ? "update" : "create",
    entityType: "feature",
    entityId: savedId,
    entityLabel: title,
    summary: `${id > 0 ? "Updated" : "Created"} ${category} feature (${status})`,
    metadata: { slug, category, status, photoCount: mediaGallery.length },
  });

  updateTag("portfolio");
  updateTag("features");
  refreshAdminViews();
}

export async function deleteFeatureAction(id: number) {
  await requireAdmin();
  const [existing] = await db
    .select({ id: features.id, title: features.title, category: features.category })
    .from(features)
    .where(eq(features.id, id))
    .limit(1);

  if (!existing) return;

  await db.delete(features).where(eq(features.id, id));

  await recordAuditLog({
    action: "delete",
    entityType: "feature",
    entityId: existing.id,
    entityLabel: existing.title,
    summary: `Deleted ${existing.category} feature item`,
  });

  updateTag("portfolio");
  updateTag("features");
  refreshAdminViews();
}

/* -------------------------------------------------------------------------- */
/* 5. Engagements                                                             */
/* -------------------------------------------------------------------------- */
export async function saveEngagementAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id") || 0);
  const title = String(formData.get("title") || "").trim();
  const mediaGallery = parseGallery(formData.get("mediaGallery"));

  const payload = {
    title,
    organization: String(formData.get("organization") || "").trim(),
    role: String(formData.get("role") || "").trim(),
    eventDate: String(formData.get("eventDate") || "").trim(),
    location: String(formData.get("location") || "Remote").trim(),
    description: String(formData.get("description") || "").trim(),
    proofUrl: String(formData.get("proofUrl") || "").trim() || null,
    mediaGallery,
  };

  let savedId = id;
  if (id > 0) {
    await db.update(engagements).set(payload).where(eq(engagements.id, id));
  } else {
    const [inserted] = await db
      .insert(engagements)
      .values(payload)
      .returning({ id: engagements.id });
    savedId = inserted?.id ?? 0;
  }

  await recordAuditLog({
    action: id > 0 ? "update" : "create",
    entityType: "engagement",
    entityId: savedId,
    entityLabel: title,
    summary: `${id > 0 ? "Updated" : "Created"} engagement with ${payload.organization}`,
    metadata: { organization: payload.organization, role: payload.role, photoCount: mediaGallery.length },
  });

  updateTag("portfolio");
  updateTag("landing");
  refreshAdminViews();
}

export async function deleteEngagementAction(id: number) {
  await requireAdmin();
  const [existing] = await db
    .select({ id: engagements.id, title: engagements.title })
    .from(engagements)
    .where(eq(engagements.id, id))
    .limit(1);

  if (!existing) return;

  await db.delete(engagements).where(eq(engagements.id, id));

  await recordAuditLog({
    action: "delete",
    entityType: "engagement",
    entityId: existing.id,
    entityLabel: existing.title,
    summary: "Deleted engagement entry",
  });

  updateTag("portfolio");
  updateTag("landing");
  refreshAdminViews();
}

/* -------------------------------------------------------------------------- */
/* 6. Achievements                                                            */
/* -------------------------------------------------------------------------- */
export async function saveAchievementAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id") || 0);
  const title = String(formData.get("title") || "").trim();
  const mediaGallery = parseGallery(formData.get("mediaGallery"));

  const payload = {
    title,
    issuer: String(formData.get("issuer") || "").trim(),
    dateEarned: String(formData.get("dateEarned") || "").trim(),
    category: String(formData.get("category") || "Achievement").trim(),
    credentialUrl: String(formData.get("credentialUrl") || "").trim() || null,
    mediaGallery,
  };

  let savedId = id;
  if (id > 0) {
    await db.update(achievements).set(payload).where(eq(achievements.id, id));
  } else {
    const [inserted] = await db
      .insert(achievements)
      .values(payload)
      .returning({ id: achievements.id });
    savedId = inserted?.id ?? 0;
  }

  await recordAuditLog({
    action: id > 0 ? "update" : "create",
    entityType: "achievement",
    entityId: savedId,
    entityLabel: title,
    summary: `${id > 0 ? "Updated" : "Created"} achievement (${payload.category})`,
    metadata: { issuer: payload.issuer, category: payload.category, photoCount: mediaGallery.length },
  });

  updateTag("portfolio");
  updateTag("landing");
  refreshAdminViews();
}

export async function deleteAchievementAction(id: number) {
  await requireAdmin();
  const [existing] = await db
    .select({ id: achievements.id, title: achievements.title })
    .from(achievements)
    .where(eq(achievements.id, id))
    .limit(1);

  if (!existing) return;

  await db.delete(achievements).where(eq(achievements.id, id));

  await recordAuditLog({
    action: "delete",
    entityType: "achievement",
    entityId: existing.id,
    entityLabel: existing.title,
    summary: "Deleted achievement entry",
  });

  updateTag("portfolio");
  updateTag("landing");
  refreshAdminViews();
}

/* -------------------------------------------------------------------------- */
/* 7. Media Assets                                                            */
/* -------------------------------------------------------------------------- */
export async function deleteMediaAssetAction(id: number) {
  await requireAdmin();
  const [asset] = await db
    .select()
    .from(mediaAssets)
    .where(eq(mediaAssets.id, id))
    .limit(1);

  if (!asset) return;

  await db.delete(mediaAssets).where(eq(mediaAssets.id, id));

  await recordAuditLog({
    action: "delete",
    entityType: "media",
    entityId: asset.id,
    entityLabel: asset.fileName,
    summary: `Deleted Neon media asset from folder "${asset.folder}"`,
    metadata: { url: asset.url, folder: asset.folder },
  });

  refreshAdminViews();
}

/* -------------------------------------------------------------------------- */
/* 8. Organizational Affiliations                                             */
/* -------------------------------------------------------------------------- */
export async function saveAffiliationAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id") || 0);
  const organization = String(formData.get("organization") || "").trim();
  const accent = String(formData.get("accent") || "purple") as
    | "purple"
    | "goldenrod"
    | "mint"
    | "coral"
    | "sky";

  const payload = {
    organization,
    role: String(formData.get("role") || "").trim(),
    period: String(formData.get("period") || "").trim(),
    category: String(formData.get("category") || "Advocacy").trim(),
    description: String(formData.get("description") || "").trim(),
    logoUrl: String(formData.get("logoUrl") || "").trim() || null,
    websiteUrl: String(formData.get("websiteUrl") || "").trim() || null,
    accent,
    sortOrder: Number(formData.get("sortOrder") || 0),
    isActive: formData.get("isActive") === "on",
  };

  let savedId = id;
  if (id > 0) {
    await db.update(affiliations).set(payload).where(eq(affiliations.id, id));
  } else {
    const [inserted] = await db
      .insert(affiliations)
      .values(payload)
      .returning({ id: affiliations.id });
    savedId = inserted?.id ?? 0;
  }

  await recordAuditLog({
    action: id > 0 ? "update" : "create",
    entityType: "affiliation",
    entityId: savedId,
    entityLabel: organization,
    summary: `${id > 0 ? "Updated" : "Added"} organizational affiliation (${payload.role})`,
    metadata: { role: payload.role, period: payload.period, isActive: payload.isActive },
  });

  updateTag("portfolio");
  updateTag("landing");
  refreshAdminViews();
}

export async function deleteAffiliationAction(id: number) {
  await requireAdmin();
  const [existing] = await db
    .select({ id: affiliations.id, organization: affiliations.organization })
    .from(affiliations)
    .where(eq(affiliations.id, id))
    .limit(1);

  if (!existing) return;

  await db.delete(affiliations).where(eq(affiliations.id, id));

  await recordAuditLog({
    action: "delete",
    entityType: "affiliation",
    entityId: existing.id,
    entityLabel: existing.organization,
    summary: "Deleted organizational affiliation",
  });

  updateTag("portfolio");
  updateTag("landing");
  refreshAdminViews();
}