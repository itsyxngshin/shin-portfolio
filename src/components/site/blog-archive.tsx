"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Search } from "lucide-react";
import type { PostItem } from "@/db/schema";
import { MediaFrame } from "@/components/ui/media-frame";

export function BlogArchive({ posts }: { posts: PostItem[] }) {
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string>("ALL");

  const allTags = useMemo(() => {
    const set = new Set<string>();
    posts.forEach((p) => p.tags.forEach((t) => set.add(t)));
    return ["ALL", ...Array.from(set)];
  }, [posts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesTag =
        activeTag === "ALL" || post.tags.includes(activeTag);
      const matchesQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q));
      return matchesTag && matchesQuery;
    });
  }, [posts, query, activeTag]);

  return (
    <div className="space-y-8">
      {/* Search + Tag Strip (Crisp Architectural Geometry — No Pills) */}
      <div className="glass-panel space-y-4 rounded-2xl p-4 sm:p-5">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles by title, topic, or tag..."
            className="w-full rounded-lg border border-border-subtle bg-canvas/80 py-2.5 pr-4 pl-10 font-body text-sm text-ink placeholder:text-ink-muted focus:border-brand-purple focus:outline-none"
          />
        </div>

        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {allTags.map((tag) => {
            const selected = activeTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setActiveTag(tag)}
                className={`shrink-0 cursor-pointer rounded-md border px-3 py-1.5 font-mono text-xs font-bold transition ${
                  selected
                    ? "border-brand-purple bg-brand-purple text-white"
                    : "border-border-subtle bg-canvas/60 text-ink-muted hover:border-goldenrod hover:text-ink"
                }`}
              >
                {tag === "ALL" ? "ALL POSTS" : `#${tag}`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Article Grid */}
      {filtered.length === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center font-mono text-sm text-ink-muted">
          No matching posts found. Try clearing your filter.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filtered.map((post, idx) => {
            const isLead = idx === 0 && activeTag === "ALL" && !query;
            const dateStr = post.publishedAt
              ? new Date(post.publishedAt).toLocaleDateString("en-PH", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
              : "Recent";

            return (
              <article
                key={post.id}
                className={`group glass-panel flex flex-col overflow-hidden rounded-2xl transition hover:-translate-y-0.5 hover:border-goldenrod ${
                  isLead ? "md:col-span-2 md:grid md:grid-cols-12" : ""
                }`}
              >
                <Link
                  href={`/blog/${post.slug}`}
                  className={isLead ? "block md:col-span-5" : "block p-4 pb-0"}
                >
                  <MediaFrame
                    src={post.coverUrl}
                    alt={post.title}
                    aspectClassName={isLead ? "h-full min-h-56" : "aspect-[16/9]"}
                    className={isLead ? "h-full rounded-none border-0" : "rounded-xl"}
                    placeholderLabel="Blog cover — upload in /admin"
                  />
                </Link>

                <div
                  className={`flex flex-1 flex-col justify-between p-5 sm:p-6 ${
                    isLead ? "md:col-span-7" : ""
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] font-bold text-ink-muted">
                      <span className="rounded-md bg-goldenrod-soft px-2 py-0.5 text-goldenrod">
                        {dateStr}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-brand-purple" />
                        {post.readingTimeMin} MIN READ
                      </span>
                    </div>

                    <h2 className="mt-3 font-sans text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="transition-colors hover:text-brand-purple"
                      >
                        {post.title}
                      </Link>
                    </h2>

                    <p className="font-body mt-2.5 text-sm leading-relaxed text-ink-muted">
                      {post.excerpt}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle/70 pt-4">
                    <div className="flex flex-wrap gap-1.5">
                      {post.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-border-subtle bg-surface px-2 py-0.5 font-mono text-[11px] font-bold text-ink-muted"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>

                    <Link
                      href={`/blog/${post.slug}`}
                      className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-brand-purple transition hover:gap-2"
                    >
                      READ NOTE
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}