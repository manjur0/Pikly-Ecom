import type { Metadata } from "next";
import { BlogListing } from "@/components/store/blog-listing";
import { getPublishedBlogPosts } from "@/lib/data/storefront";

export const metadata: Metadata = {
  title: "Blog & Stories",
  description:
    "Style notes, natural fabric guides, and capsule wardrobe stories from Pikly.",
};

export default async function BlogPage() {
  const posts = await getPublishedBlogPosts();

  return (
    <main>
      <section className="border-b border-border/70 bg-background pt-12 pb-10">
        <div className="pikly-container max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs font-medium">
            <span className="size-1.5 rounded-full bg-black" aria-hidden />
            Blog · Style &amp; Stories
          </span>
          <h1 className="mt-4 font-heading text-4xl font-medium tracking-tight sm:text-5xl">
            Elevating your daily style journey
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Editorial perspectives on breathable linen, wardrobe longevity, and
            minimalist tailoring across Bangladesh.
          </p>
        </div>
      </section>

      <BlogListing posts={posts} />
    </main>
  );
}
