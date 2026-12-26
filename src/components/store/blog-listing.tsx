"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { BlogPostRow } from "@/lib/data/fallback-catalog";
import { formatDate } from "@/lib/format";
import { cn } from "cn";

function getExcerpt(post: BlogPostRow): string {
  const content = post.content as { excerpt?: string };
  return (
    content?.excerpt ??
    "Insights on fabrics, modern tailoring, and capsule wardrobe care."
  );
}

export function BlogListing({ posts }: { posts: BlogPostRow[] }) {
  const types = useMemo(
    () => ["All", ...Array.from(new Set(posts.map((p) => p.type)))],
    [posts]
  );
  const [activeType, setActiveType] = useState("All");

  const filtered = useMemo(
    () =>
      activeType === "All"
        ? posts
        : posts.filter((post) => post.type === activeType),
    [posts, activeType]
  );

  const [featured, ...rest] = filtered;

  return (
    <section className="pikly-container py-12">
      {/* Type Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {types.map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setActiveType(type)}
            className={cn(
              "rounded-full px-4 py-2 text-xs font-medium transition-colors",
              activeType === type
                ? "bg-black text-white"
                : "bg-card text-foreground hover:bg-card/75"
            )}
          >
            {type}
          </button>
        ))}
      </div>

      {featured && (
        <Link
          href={`/blog/${featured.slug}`}
          className="group mt-8 grid overflow-hidden rounded-2xl bg-white ring-1 ring-border/70 transition-shadow hover:shadow-md lg:grid-cols-12"
        >
          <div className="relative min-h-[260px] bg-card lg:col-span-6 lg:min-h-[340px]">
            <Image
              src={featured.cover ?? "/images/editorial/hero-main.jpg"}
              alt={featured.title}
              fill
              sizes="(max-width: 1024px) 100vw, 560px"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </div>
          <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-6">
            <div>
              <Badge variant="secondary" className="rounded-full text-xs">
                {featured.type}
              </Badge>
              <h2 className="mt-4 font-heading text-2xl font-medium tracking-tight group-hover:underline sm:text-3xl">
                {featured.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {getExcerpt(featured)}
              </p>
            </div>
            <div className="mt-8 flex items-center justify-between border-t border-border/60 pt-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5" />
                {featured.read_minutes} min read
              </span>
              <span>{formatDate(featured.published_at)}</span>
            </div>
          </div>
        </Link>
      )}

      {rest.length > 0 && (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-border/70 transition-shadow hover:shadow-md"
            >
              <div className="relative aspect-[16/10] bg-card">
                <Image
                  src={post.cover ?? "/images/editorial/collection-mens.jpg"}
                  alt={post.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 380px"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <Badge variant="secondary" className="rounded-full text-[11px]">
                    {post.type}
                  </Badge>
                  <h3 className="mt-3 font-heading text-lg font-medium leading-snug group-hover:underline">
                    {post.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {getExcerpt(post)}
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-border/60 pt-3 text-[11px] text-muted-foreground">
                  <span>{post.read_minutes} min read</span>
                  <span>{formatDate(post.published_at)}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
