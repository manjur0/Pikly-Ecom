import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Clock } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  getBlogPostBySlug,
  getPublishedBlogPosts,
} from "@/lib/data/storefront";
import { formatDate } from "@/lib/format";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import { getSiteUrl } from "@/lib/supabase/env";

export async function generateStaticParams() {
  const posts = await getPublishedBlogPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) return { title: "Article not found" };
  const content = post.content as { excerpt?: string };
  const cover = post.cover ?? "/images/editorial/hero-main.jpg";
  return {
    title: post.title,
    description: content?.excerpt,
    openGraph: {
      type: "article",
      title: post.title,
      description: content?.excerpt,
      images: [{ url: cover, alt: post.title }],
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, allPosts] = await Promise.all([
    getBlogPostBySlug(slug),
    getPublishedBlogPosts(),
  ]);

  if (!post) {
    notFound();
  }

  const currentIdx = allPosts.findIndex((item) => item.id === post.id);
  const nextPost =
    allPosts.length > 1
      ? allPosts[(currentIdx + 1) % allPosts.length]
      : null;

  const content = post.content as {
    excerpt?: string;
    body?: string;
    bodyHtml?: string;
    sections?: { heading?: string; text?: string }[];
  };
  const siteUrl = getSiteUrl().replace(/\/$/, "");
  const coverPath = post.cover ?? "/images/editorial/hero-main.jpg";

  return (
    <main className="pikly-container py-10 md:py-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: post.title,
          description: content?.excerpt ?? "",
          image: `${siteUrl}${coverPath}`,
          datePublished: post.published_at ?? post.created_at,
          author: { "@type": "Organization", name: "Pikly" },
          publisher: { "@type": "Organization", name: "Pikly" },
        }}
      />
      <div className="mx-auto max-w-3xl">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/blog">Blog</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{post.type}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="mt-6 space-y-4">
          <Badge variant="secondary" className="rounded-full text-xs">
            {post.type}
          </Badge>
          <h1 className="font-heading text-3xl leading-tight font-medium tracking-tight sm:text-5xl">
            {post.title}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5" />
              {post.read_minutes} min read
            </span>
            <span>{formatDate(post.published_at)}</span>
          </div>
        </div>

        <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-2xl bg-card">
          <Image
            src={post.cover ?? "/images/editorial/hero-main.jpg"}
            alt={post.title}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 768px"
            className="object-cover"
          />
        </div>

        <article className="mt-10 space-y-6 text-base leading-relaxed text-foreground/90">
          {content?.excerpt && (
            <p className="font-heading text-xl leading-relaxed font-medium text-foreground">
              {content.excerpt}
            </p>
          )}
          {content?.body && (
            <p className="text-sm leading-7 text-muted-foreground sm:text-base">
              {content.body}
            </p>
          )}
          {content?.bodyHtml && (
            <div
              className="prose prose-sm max-w-none text-muted-foreground"
              dangerouslySetInnerHTML={{
                __html: sanitizeRichHtml(content.bodyHtml),
              }}
            />
          )}
          {Array.isArray(content?.sections) &&
            content.sections.map((section, idx) => (
              <section key={idx} className="space-y-2 pt-2">
                {section.heading && (
                  <h2 className="font-heading text-2xl font-medium tracking-tight">
                    {section.heading}
                  </h2>
                )}
                {section.text && (
                  <p className="text-sm leading-7 text-muted-foreground sm:text-base">
                    {section.text}
                  </p>
                )}
              </section>
            ))}
        </article>

        {/* Next Blog */}
        {nextPost && (
          <Link
            href={`/blog/${nextPost.slug}`}
            className="group mt-14 flex items-center justify-between gap-6 rounded-2xl bg-card p-6 transition-colors hover:bg-card/80"
          >
            <div className="space-y-1">
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Next blog
              </span>
              <h3 className="font-heading text-xl font-medium group-hover:underline">
                {nextPost.title}
              </h3>
            </div>
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-black text-white transition-transform group-hover:translate-x-1">
              <ArrowRight className="size-4" />
            </div>
          </Link>
        )}
      </div>
    </main>
  );
}
