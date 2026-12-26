import Link from "next/link";
import { JsonLd } from "@/components/seo/json-ld";
import { HomeBlogSection } from "@/components/store/home-blog-section";
import { HomeBrandStory } from "@/components/store/home-brand-story";
import { HomeCollections } from "@/components/store/home-collections";
import { HomeFeatures } from "@/components/store/home-features";
import { HomeHero } from "@/components/store/home-hero";
import { HomeTestimonials } from "@/components/store/home-testimonials";
import { ProductCard } from "@/components/store/product-card";
import { Button } from "@/components/ui/button";
import {
  getFeaturedReviews,
  getPublishedBlogPosts,
  getPublishedProducts,
  getSiteContent,
} from "@/lib/data/storefront";
import { getSiteUrl } from "@/lib/supabase/env";

export default async function HomePage() {
  const [siteContent, products, reviews, blogPosts] = await Promise.all([
    getSiteContent(),
    getPublishedProducts(),
    getFeaturedReviews(),
    getPublishedBlogPosts(),
  ]);

  const newArrivals = products
    .filter((p) => p.badge?.toLowerCase() === "new")
    .concat(products.filter((p) => p.badge?.toLowerCase() !== "new"))
    .slice(0, 9);

  const bestSellers = products
    .filter((p) => p.badge?.toLowerCase() === "best seller")
    .concat(products.filter((p) => p.badge?.toLowerCase() !== "best seller"))
    .slice(0, 6);

  const siteUrl = getSiteUrl().replace(/\/$/, "");

  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Pikly",
          url: siteUrl,
          logo: `${siteUrl}/images/editorial/hero-main.jpg`,
          contactPoint: {
            "@type": "ContactPoint",
            email: siteContent.contact.email,
            telephone: siteContent.contact.phone,
            contactType: "customer service",
            areaServed: "BD",
          },
        }}
      />
      {/* 1. Hero + 7 Thumbnail Switchers */}
      <HomeHero {...siteContent.hero} />

      {/* 2. New Arrivals (3x3 Grid = 9 Cards) */}
      <section className="pikly-container py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs font-medium">
              <span className="size-1.5 rounded-full bg-black" aria-hidden />
              New arrivals
            </span>
            <h2 className="mt-3 font-heading text-3xl font-medium tracking-tight sm:text-4xl">
              Fresh fits in
              <br />
              our latest drop
            </h2>
          </div>
          <Button asChild className="h-10 w-fit px-6 text-xs">
            <Link href="/shop?sort=newest">See all new arrivals</Link>
          </Button>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-6 md:gap-y-10">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 3. Brand Story ("Defining modern style") */}
      <HomeBrandStory />

      {/* 4. Best Sellers (3x2 Grid = 6 Cards) */}
      <section className="pikly-container py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs font-medium">
              <span className="size-1.5 rounded-full bg-black" aria-hidden />
              Best sellers
            </span>
            <h2 className="mt-3 font-heading text-3xl font-medium tracking-tight sm:text-4xl">
              Our signature
              <br />
              best selling pieces
            </h2>
          </div>
          <Button asChild className="h-10 w-fit px-6 text-xs">
            <Link href="/shop?sort=popular">See all best sellers</Link>
          </Button>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-6 md:gap-y-10">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 5. Alternating Collections (Men, Women, Children) */}
      <HomeCollections />

      {/* 6. Testimonials Quote Card + 5 Tabs */}
      <HomeTestimonials reviews={reviews} />

      {/* 7. Features 3x2 Grid */}
      <HomeFeatures />

      {/* 8. Latest 3 Blog Posts */}
      <HomeBlogSection posts={blogPosts} />
    </main>
  );
}
