import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProductCard } from "@/components/store/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getPublishedBlogPosts,
  getPublishedProducts,
} from "@/lib/data/storefront";

export const metadata: Metadata = {
  title: "Search",
  description: "Search Pikly garments, accessories, and editorial stories.",
};

async function SearchResults({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = q.trim().toLowerCase();

  const [products, posts] = await Promise.all([
    getPublishedProducts(),
    getPublishedBlogPosts(),
  ]);

  const matchingProducts = query
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          (p.description ?? "").toLowerCase().includes(query) ||
          (p.material ?? "").toLowerCase().includes(query) ||
          (p.category?.name ?? "").toLowerCase().includes(query)
      )
    : products.slice(0, 6);

  const matchingPosts = query
    ? posts.filter(
        (post) =>
          post.title.toLowerCase().includes(query) ||
          post.type.toLowerCase().includes(query)
      )
    : [];

  return (
    <div className="space-y-12">
      <form action="/search" method="GET" className="flex max-w-xl gap-2">
        <Input
          name="q"
          defaultValue={q}
          placeholder="Search linen shirts, boxy tees, blazers..."
          className="h-11 bg-white"
        />
        <Button type="submit" className="h-11 px-6">
          Search
        </Button>
      </form>

      <section className="space-y-5">
        <h2 className="font-heading text-2xl font-medium">
          {query
            ? `Products matching "${q}" (${matchingProducts.length})`
            : "Popular pieces"}
        </h2>
        {matchingProducts.length === 0 ? (
          <div className="rounded-2xl bg-card/70 p-10 text-center text-sm text-muted-foreground">
            No products matched your search.{" "}
            <Link href="/shop" className="font-medium text-foreground underline">
              View all items
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-6">
            {matchingProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {matchingPosts.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-heading text-2xl font-medium">
            Journal Articles ({matchingPosts.length})
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {matchingPosts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="rounded-2xl bg-white p-5 ring-1 ring-border hover:shadow-sm"
              >
                <span className="text-xs font-medium text-muted-foreground">
                  {post.type}
                </span>
                <h3 className="mt-1 font-heading text-lg font-medium">
                  {post.title}
                </h3>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  return (
    <main className="pikly-container py-12 md:py-16">
      <div className="mb-8 space-y-2">
        <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs font-medium">
          <span className="size-1.5 rounded-full bg-black" aria-hidden />
          Search
        </span>
        <h1 className="font-heading text-3xl font-medium tracking-tight sm:text-4xl">
          Find your next essential
        </h1>
      </div>

      <Suspense fallback={<Skeleton className="h-72 w-full rounded-2xl" />}>
        <SearchResults searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
