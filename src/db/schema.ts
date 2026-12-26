import {
  pgTable,
  pgEnum,
  serial,
  text,
  boolean,
  integer,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";

/* -------------------------------------------------------------------------- */
/* Enums                                                                      */
/* -------------------------------------------------------------------------- */
export const publishStatusEnum = pgEnum("publish_status", [
  "draft",
  "published",
]);

export const mediaTypeEnum = pgEnum("media_type", [
  "image",
  "video",
  "document",
]);

export const accentColorEnum = pgEnum("accent_color", [
  "purple",
  "goldenrod",
  "mint",
  "coral",
  "sky",
]);

export const featureCategoryEnum = pgEnum("feature_category", [
  "press",
  "spotlight",
  "talk",
  "case-study",
]);

export const auditActionEnum = pgEnum("audit_action", [
  "create",
  "update",
  "delete",
  "upload",
  "login",
  "logout",
  "login_failed",
]);

/* -------------------------------------------------------------------------- */
/* Shared JSONB Interfaces                                                    */
/* -------------------------------------------------------------------------- */
export interface MetricItem {
  label: string;
  value: string;
  accent?: "goldenrod" | "purple" | "mint" | "coral";
}

export interface HeroBadge {
  title: string;
  subtitle: string;
  accent: "purple" | "goldenrod" | "mint" | "coral";
}

export interface MediaGalleryItem {
  url: string;
  alt: string;
  type: "image" | "video";
  caption: string;
  contextTag?: string;
}

export interface SocialLinks {
  github?: string;
  linkedin?: string;
  email?: string;
  x?: string;
}

/* -------------------------------------------------------------------------- */
/* 1. Media Library + Binary Payloads (Neon DB Storage)                       */
/* -------------------------------------------------------------------------- */
export const mediaAssets = pgTable("media_assets", {
  id: serial("id").primaryKey(),
  fileName: text("file_name").notNull(),
  fileKey: text("file_key").notNull().unique(),
  url: text("url").notNull(),
  mediaType: mediaTypeEnum("media_type").notNull().default("image"),
  mimeType: text("mime_type").notNull(),
  altText: text("alt_text").notNull().default(""),
  folder: text("folder").notNull().default("general"),
  sizeBytes: integer("size_bytes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const mediaBlobs = pgTable("media_blobs", {
  assetId: integer("asset_id")
    .primaryKey()
    .references(() => mediaAssets.id, { onDelete: "cascade" }),
  dataBase64: text("data_base64").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/* -------------------------------------------------------------------------- */
/* 2. Site Profile (Hero, Slideshow, About, Metrics & CV)                     */
/* -------------------------------------------------------------------------- */
export const siteProfile = pgTable("site_profile", {
  id: serial("id").primaryKey(),
  brandMonogram: text("brand_monogram").notNull().default("ADOR"),
  fullName: text("full_name").notNull(),
  roleTitle: text("role_title").notNull(),
  heroHeadlinePrefix: text("hero_headline_prefix").notNull().default("Hi, I am"),
  heroTagline: text("hero_tagline").notNull(),
  aboutSummary: text("about_summary").notNull(),
  availabilityText: text("availability_text")
    .notNull()
    .default("OPEN TO WORK"),
  isAvailable: boolean("is_available").notNull().default(true),
  portraitUrl: text("portrait_url"),
  portraitType: mediaTypeEnum("portrait_type").notNull().default("image"),
  heroSlides: jsonb("hero_slides")
    .$type<MediaGalleryItem[]>()
    .notNull()
    .default([]),
  cvUrl: text("cv_url"),
  metrics: jsonb("metrics").$type<MetricItem[]>().notNull().default([]),
  heroBadges: jsonb("hero_badges").$type<HeroBadge[]>().notNull().default([]),
  socialLinks: jsonb("social_links").$type<SocialLinks>().notNull().default({}),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

/* -------------------------------------------------------------------------- */
/* 3. Services Offered                                                        */
/* -------------------------------------------------------------------------- */
export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  iconName: text("icon_name").notNull().default("code"),
  accent: accentColorEnum("accent").notNull().default("purple"),
  features: jsonb("features").$type<string[]>().notNull().default([]),
  sortOrder: integer("sort_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
});

/* -------------------------------------------------------------------------- */
/* 4. Projects                                                                */
/* -------------------------------------------------------------------------- */
export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  summary: text("summary").notNull(),
  contentMd: text("content_md").notNull().default(""),
  techStack: jsonb("tech_stack").$type<string[]>().notNull().default([]),
  keyFeatures: jsonb("key_features").$type<string[]>().notNull().default([]),
  coverUrl: text("cover_url"),
  coverType: mediaTypeEnum("cover_type").notNull().default("image"),
  mediaGallery: jsonb("media_gallery")
    .$type<MediaGalleryItem[]>()
    .notNull()
    .default([]),
  repoUrl: text("repo_url"),
  liveUrl: text("live_url"),
  featured: boolean("featured").notNull().default(false),
  status: publishStatusEnum("status").notNull().default("draft"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/* -------------------------------------------------------------------------- */
/* 5. Blog Posts                                                              */
/* -------------------------------------------------------------------------- */
export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  excerpt: text("excerpt").notNull(),
  contentMd: text("content_md").notNull().default(""),
  tags: jsonb("tags").$type<string[]>().notNull().default([]),
  coverUrl: text("cover_url"),
  mediaGallery: jsonb("media_gallery")
    .$type<MediaGalleryItem[]>()
    .notNull()
    .default([]),
  readingTimeMin: integer("reading_time_min").notNull().default(4),
  status: publishStatusEnum("status").notNull().default("draft"),
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/* -------------------------------------------------------------------------- */
/* 6. Engagements (Talks, Workshops, Advocacy & Freelance)                    */
/* -------------------------------------------------------------------------- */
export const engagements = pgTable("engagements", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  organization: text("organization").notNull(),
  role: text("role").notNull(),
  eventDate: text("event_date").notNull(),
  location: text("location").notNull().default("Remote"),
  description: text("description").notNull(),
  mediaUrl: text("media_url"),
  proofUrl: text("proof_url"),
  mediaGallery: jsonb("media_gallery")
    .$type<MediaGalleryItem[]>()
    .notNull()
    .default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/* -------------------------------------------------------------------------- */
/* 7. Achievements & Certifications                                           */
/* -------------------------------------------------------------------------- */
export const achievements = pgTable("achievements", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  issuer: text("issuer").notNull(),
  dateEarned: text("date_earned").notNull(),
  category: text("category").notNull().default("Certification"),
  badgeUrl: text("badge_url"),
  credentialUrl: text("credential_url"),
  mediaGallery: jsonb("media_gallery")
    .$type<MediaGalleryItem[]>()
    .notNull()
    .default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/* -------------------------------------------------------------------------- */
/* 8. Features Page (Press, Spotlights, Talks & Deep Dives)                   */
/* -------------------------------------------------------------------------- */
export const features = pgTable("features", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  category: featureCategoryEnum("category").notNull().default("spotlight"),
  publication: text("publication").notNull(),
  publishedLabel: text("published_label").notNull(),
  summary: text("summary").notNull(),
  highlights: jsonb("highlights").$type<string[]>().notNull().default([]),
  externalUrl: text("external_url"),
  externalLabel: text("external_label").default("Read Feature"),
  accent: accentColorEnum("accent").notNull().default("goldenrod"),
  mediaGallery: jsonb("media_gallery")
    .$type<MediaGalleryItem[]>()
    .notNull()
    .default([]),
  featured: boolean("featured").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  status: publishStatusEnum("status").notNull().default("published"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/* -------------------------------------------------------------------------- */
/* 9. Admin Audit Logs                                                        */
/* -------------------------------------------------------------------------- */
export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  action: auditActionEnum("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id"),
  entityLabel: text("entity_label").notNull(),
  summary: text("summary").notNull(),
  metadata: jsonb("metadata")
    .$type<Record<string, unknown>>()
    .notNull()
    .default({}),
  ipAddress: text("ip_address").notNull().default("unknown"),
  userAgent: text("user_agent").notNull().default("unknown"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const affiliations = pgTable("affiliations", {
  id: serial("id").primaryKey(),
  organization: text("organization").notNull(),
  role: text("role").notNull(),
  period: text("period").notNull(),
  category: text("category").notNull().default("Advocacy"),
  description: text("description").notNull().default(""),
  logoUrl: text("logo_url"),
  websiteUrl: text("website_url"),
  accent: accentColorEnum("accent").notNull().default("purple"),
  sortOrder: integer("sort_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/* -------------------------------------------------------------------------- */
/* Inferred Row Types                                                         */
/* -------------------------------------------------------------------------- */
export type MediaAssetItem = typeof mediaAssets.$inferSelect;
export type SiteProfile = typeof siteProfile.$inferSelect;
export type ServiceItem = typeof services.$inferSelect;
export type ProjectItem = typeof projects.$inferSelect;
export type PostItem = typeof posts.$inferSelect;
export type EngagementItem = typeof engagements.$inferSelect;
export type AchievementItem = typeof achievements.$inferSelect;
export type FeatureItem = typeof features.$inferSelect;
export type AuditLogItem = typeof auditLogs.$inferSelect;
export type AffiliationItem = typeof affiliations.$inferSelect;