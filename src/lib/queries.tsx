import { cacheLife, cacheTag } from "next/cache";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  siteProfile,
  services,
  projects,
  posts,
  engagements,
  achievements,
  features,
  affiliations,
} from "@/db/schema";

const PORTFOLIO_CACHE = {
  stale: 300,       // 5 min client cache
  revalidate: 3600, // 1 hour background refresh
  expire: 86400,    // 24 hour max lifetime
};

export async function getLandingPageData() {
  "use cache";
  cacheLife(PORTFOLIO_CACHE);
  cacheTag("portfolio", "landing");

  const [
    [profile],
    activeServices,
    activeAffiliations,
    publishedProjects,
    publishedPosts,
    allEngagements,
    allAchievements,
  ] = await Promise.all([
    db.select().from(siteProfile).limit(1),
    db
      .select()
      .from(services)
      .where(eq(services.isActive, true))
      .orderBy(asc(services.sortOrder)),
    db
      .select()
      .from(affiliations)
      .where(eq(affiliations.isActive, true))
      .orderBy(asc(affiliations.sortOrder), desc(affiliations.createdAt)),
    db
      .select()
      .from(projects)
      .where(eq(projects.status, "published"))
      .orderBy(desc(projects.featured), desc(projects.createdAt)),
    db
      .select()
      .from(posts)
      .where(eq(posts.status, "published"))
      .orderBy(desc(posts.publishedAt)),
    db.select().from(engagements).orderBy(desc(engagements.createdAt)),
    db.select().from(achievements).orderBy(desc(achievements.createdAt)),
  ]);

  return {
    profile,
    services: activeServices,
    affiliations: activeAffiliations,
    projects: publishedProjects,
    posts: publishedPosts,
    engagements: allEngagements,
    achievements: allAchievements,
  };
}

export async function getFeaturesPageData() {
  "use cache";
  cacheLife(PORTFOLIO_CACHE);
  cacheTag("portfolio", "features");

  const [[profile], publishedFeatures] = await Promise.all([
    db.select().from(siteProfile).limit(1),
    db
      .select()
      .from(features)
      .where(eq(features.status, "published"))
      .orderBy(
        desc(features.featured),
        asc(features.sortOrder),
        desc(features.createdAt)
      ),
  ]);

  return { profile, features: publishedFeatures };
}

export async function getProjectBySlug(slug: string) {
  "use cache";
  cacheLife(PORTFOLIO_CACHE);
  cacheTag("portfolio", "projects", `project-${slug}`);

  const [[profile], [project]] = await Promise.all([
    db.select().from(siteProfile).limit(1),
    db.select().from(projects).where(eq(projects.slug, slug)).limit(1),
  ]);

  return { profile, project };
}

export async function getPublishedProjectSlugs() {
  "use cache";
  cacheLife(PORTFOLIO_CACHE);
  cacheTag("portfolio", "projects");

  const rows = await db
    .select({ slug: projects.slug })
    .from(projects)
    .where(eq(projects.status, "published"));

  return rows.length > 0 ? rows : [{ slug: "__placeholder__" }];
}

export async function getBlogPostsData() {
  "use cache";
  cacheLife(PORTFOLIO_CACHE);
  cacheTag("portfolio", "posts");

  const [[profile], publishedPosts] = await Promise.all([
    db.select().from(siteProfile).limit(1),
    db
      .select()
      .from(posts)
      .where(eq(posts.status, "published"))
      .orderBy(desc(posts.publishedAt), desc(posts.createdAt)),
  ]);

  return { profile, posts: publishedPosts };
}

export async function getPostBySlug(slug: string) {
  "use cache";
  cacheLife(PORTFOLIO_CACHE);
  cacheTag("portfolio", "posts", `post-${slug}`);

  const [[profile], [post]] = await Promise.all([
    db.select().from(siteProfile).limit(1),
    db.select().from(posts).where(eq(posts.slug, slug)).limit(1),
  ]);

  return { profile, post };
}

export async function getPublishedPostSlugs() {
  "use cache";
  cacheLife(PORTFOLIO_CACHE);
  cacheTag("portfolio", "posts");

  const rows = await db
    .select({ slug: posts.slug })
    .from(posts)
    .where(eq(posts.status, "published"));

  return rows.length > 0 ? rows : [{ slug: "__placeholder__" }];
}