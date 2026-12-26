import { Suspense } from "react";
import { asc, desc } from "drizzle-orm";
import { isAdminAuthenticated } from "@/lib/auth";
import { db } from "@/db";
import {
  achievements,
  affiliations,
  engagements,
  features,
  mediaAssets,
  posts,
  projects,
  siteProfile,
} from "@/db/schema";
import { AdminLoginForm } from "@/components/admin/login-form";
import { AdminWorkbench } from "@/components/admin/admin-workbench";

export const metadata = {
  title: "Admin CMS | Portfolio",
  robots: { index: false, follow: false },
};

async function AdminGate() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return <AdminLoginForm />;
  }

  const [
    [profile],
    allProjects,
    allPosts,
    allFeatures,
    allEngagements,
    allAchievements,
    allAffiliations,
    allMedia,
  ] = await Promise.all([
    db.select().from(siteProfile).limit(1),
    db.select().from(projects).orderBy(desc(projects.createdAt)),
    db.select().from(posts).orderBy(desc(posts.createdAt)),
    db.select().from(features).orderBy(desc(features.createdAt)),
    db.select().from(engagements).orderBy(desc(engagements.createdAt)),
    db.select().from(achievements).orderBy(desc(achievements.createdAt)),
    db
      .select()
      .from(affiliations)
      .orderBy(asc(affiliations.sortOrder), desc(affiliations.createdAt)),
    db.select().from(mediaAssets).orderBy(desc(mediaAssets.createdAt)),
  ]);

  return (
    <AdminWorkbench
      profile={profile ?? null}
      projects={allProjects}
      posts={allPosts}
      features={allFeatures}
      engagements={allEngagements}
      achievements={allAchievements}
      affiliations={allAffiliations}
      mediaAssets={allMedia}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <main className="bg-ambient-mesh flex min-h-screen items-center justify-center p-8">
          <div className="glass-panel rounded-xl px-6 py-4 font-mono text-xs font-bold text-ink-muted">
            Loading CMS Command Deck...
          </div>
        </main>
      }
    >
      <AdminGate />
    </Suspense>
  );
}