import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ShopCatalog } from "@/components/store/shop-catalog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getPublishedProducts,
  getStorefrontCategories,
} from "@/lib/data/storefront";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Explore Pikly's latest Men's, Women's, and Children's essentials in BDT.",
};

export default async function ShopPage() {
  const [products, categories] = await Promise.all([
    getPublishedProducts(),
    getStorefrontCategories(),
  ]);

  return (
    <main>
      {/* Shop Hero */}
      <section className="relative flex min-h-[420px] items-end overflow-hidden bg-black pt-24 pb-12 text-white">
        <Image
          src="/images/editorial/brand-story.jpg"
          alt="Pikly new season lookbook"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/45 to-black/55"
        />

        <div className="pikly-container relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/35 px-3.5 py-1 text-xs font-medium backdrop-blur-md">
              <span className="size-1.5 rounded-full bg-white" aria-hidden />
              Shop · Curated 2026
            </span>
            <h1 className="mt-4 font-heading text-4xl font-medium tracking-tight sm:text-5xl">
              The new season
            </h1>
            <p className="mt-2.5 text-sm text-white/80">
              Breathable linen, heavyweight combed cotton, and relaxed tailored
              essentials priced transparently in BDT (৳).
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              asChild
              className="h-10 rounded-full bg-white px-5 text-xs font-medium text-black hover:bg-white/90"
            >
              <Link href="/shop?sort=popular">Best sellers</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="h-10 rounded-full border-white/35 bg-white/10 px-5 text-xs font-medium text-white backdrop-blur-sm hover:bg-white/20 hover:text-white"
            >
              <Link href="/blog">Style journal</Link>
            </Button>
          </div>
        </div>
      </section>

      <Suspense
        fallback={
          <div className="pikly-container py-12">
            <Skeleton className="h-96 w-full rounded-2xl" />
          </div>
        }
      >
        <ShopCatalog products={products} categories={categories} />
      </Suspense>
    </main>
  );
}
