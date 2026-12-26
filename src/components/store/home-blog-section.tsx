import Image from "next/image";
import Link from "next/link";
import { Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { BlogPostRow } from "@/lib/data/fallback-catalog";
import { formatDate } from "@/lib/format";

function getExcerpt(post: BlogPostRow): string {
  const content = post.content as { excerpt?: string };
  return (
    content?.excerpt ??
    "Discover thoughtful perspectives on breathable fabrics and modern styling."
  );
}

export function HomeBlogSection({ posts }: { posts: BlogPostRow[] }) {
  const [leadPost, ...secondaryPosts] = posts.slice(0, 3);
  if (!leadPost) return null;

  return (
    <section className="pikly-container py-20">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs font-medium">
            <span className="size-1.5 rounded-full bg-black" aria-hidden />
            Blog &amp; Stories
          </span>
          <h2 className="mt-3 font-heading text-3xl font-medium tracking-tight sm:text-4xl">
            Elevating your
            <br />
            daily style journey
          </h2>
        </div>
        <Button asChild className="h-10 w-fit px-6 text-xs">
          <Link href="/blog">View all blogs</Link>
        </Button>
      </div>

      {/* Lead Horizontal Card */}
      <Link
        href={`/blog/${leadPost.slug}`}
        className="group mt-10 grid overflow-hidden rounded-2xl bg-white ring-1 ring-border/70 transition-shadow hover:shadow-md lg:grid-cols-12"
      >
        <div className="relative min-h-[260px] overflow-hidden bg-card lg:col-span-6 lg:min-h-[340px]">
          <Image
            src={leadPost.cover ?? "/images/editorial/hero-main.jpg"}
            alt={leadPost.title}
            fill
            sizes="(max-width: 1024px) 100vw, 560px"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </div>
        <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-6">
          <div>
            <Badge variant="secondary" className="rounded-full px-3 py-1 text-xs">
              {leadPost.type}
            </Badge>
            <h3 className="mt-4 font-heading text-2xl font-medium tracking-tight group-hover:underline sm:text-3xl">
              {leadPost.title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {getExcerpt(leadPost)}
            </p>
          </div>
          <div className="mt-8 flex items-center justify-between border-t border-border/60 pt-4 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5" />
              {leadPost.read_minutes} min read
            </span>
            <span>{formatDate(leadPost.published_at)}</span>
          </div>
        </div>
      </Link>

      {/* Two Compact Cards Below */}
      {secondaryPosts.length > 0 && (
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {secondaryPosts.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group grid grid-cols-12 overflow-hidden rounded-2xl bg-white ring-1 ring-border/70 transition-shadow hover:shadow-md"
            >
              <div className="relative col-span-5 min-h-[150px] overflow-hidden bg-card">
                <Image
                  src={post.cover ?? "/images/editorial/collection-mens.jpg"}
                  alt={post.title}
                  fill
                  sizes="220px"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </div>
              <div className="col-span-7 flex flex-col justify-between p-5">
                <div>
                  <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    {post.type}
                  </span>
                  <h3 className="mt-1.5 font-heading text-base leading-snug font-medium group-hover:underline">
                    {post.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">
                    {getExcerpt(post)}
                  </p>
                </div>
                <div className="mt-3 text-[11px] text-muted-foreground">
                  {post.read_minutes} min read
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
