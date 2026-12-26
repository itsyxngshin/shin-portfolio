import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowLeft, Calendar, Clock } from "lucide-react";
import { getPostBySlug, getPublishedPostSlugs } from "@/lib/queries";
import { Navbar } from "@/components/site/navbar";
import { MediaFrame } from "@/components/ui/media-frame";
import { PhotoEnsemble } from "@/components/ui/photo-ensemble";

export async function generateStaticParams() {
  return getPublishedPostSlugs();
}

async function BlogArticleContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { profile, post } = await getPostBySlug(slug);

  if (!post || post.status !== "published") notFound();

  const dateStr = post.publishedAt
    ? new Date(post.publishedAt).toLocaleDateString("en-PH", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "Draft";

  return (
    <div className="bg-ambient-mesh min-h-screen text-ink">
      <Navbar
        monogram={profile?.brandMonogram ?? "ADOR"}
        availabilityText={profile?.availabilityText ?? "OPEN TO WORK"}
        isAvailable={profile?.isAvailable ?? true}
      />

      <main className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6 lg:py-14">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-ink-muted transition hover:text-brand-purple"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Blog Posts
        </Link>

        <article className="glass-panel space-y-6 rounded-2xl p-6 sm:p-10">
          {/* Header Meta */}
          <header className="space-y-4 border-b border-border-subtle/70 pb-6">
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-goldenrod-soft px-2.5 py-1 text-goldenrod">
                <Calendar className="h-3.5 w-3.5" />
                {dateStr}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-border-subtle bg-surface px-2.5 py-1 text-ink-muted">
                <Clock className="h-3.5 w-3.5 text-brand-purple" />
                {post.readingTimeMin} min read
              </span>
            </div>

            <h1 className="font-sans text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
              {post.title}
            </h1>

            <p className="font-body text-base leading-relaxed text-ink-muted sm:text-lg">
              {post.excerpt}
            </p>

            <div className="flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-brand-purple/12 px-2.5 py-1 font-mono text-xs font-bold text-brand-purple"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </header>

          {/* Optional Cover Image */}
          {post.coverUrl && (
            <MediaFrame
              src={post.coverUrl}
              alt={post.title}
              priority
              className="rounded-xl"
            />
          )}

          {/* Markdown Body */}
          <div className="font-body space-y-5 text-base leading-8 text-ink/95 [&_a]:font-bold [&_a]:text-brand-purple [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-goldenrod [&_blockquote]:bg-goldenrod-soft/30 [&_blockquote]:px-4 [&_blockquote]:py-2 [&_blockquote]:italic [&_code]:rounded-sm [&_code]:bg-surface [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_code]:text-brand-purple [&_h2]:pt-4 [&_h2]:font-sans [&_h2]:text-2xl [&_h2]:font-extrabold [&_h3]:pt-3 [&_h3]:font-sans [&_h3]:text-xl [&_h3]:font-bold [&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol]:pl-6 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:border [&_pre]:border-border-subtle [&_pre]:bg-[#171326] [&_pre]:p-4 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-zinc-100 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-6">
            {post.contentMd ? (
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {post.contentMd}
              </ReactMarkdown>
            ) : (
              <p className="text-ink-muted italic">
                Full article draft coming soon — open /admin to write the
                Markdown content for this note.
              </p>
            )}
          </div>
        </article>

        {/* Supporting Photo Ensemble */}
        {post.mediaGallery && post.mediaGallery.length > 0 && (
          <PhotoEnsemble
            items={post.mediaGallery}
            title="Article Photo Context"
          />
        )}
      </main>
    </div>
  );
}

export default function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="bg-ambient-mesh flex min-h-screen items-center justify-center p-8">
          <div className="glass-panel rounded-xl px-6 py-4 font-mono text-xs font-bold text-ink-muted">
            Loading article...
          </div>
        </main>
      }
    >
      <BlogArticleContent params={params} />
    </Suspense>
  );
}