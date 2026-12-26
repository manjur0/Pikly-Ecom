import type { MetadataRoute } from "next";
import {
  getPublishedBlogPosts,
  getPublishedProducts,
} from "@/lib/data/storefront";
import { getSiteUrl } from "@/lib/supabase/env";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl().replace(/\/$/, "");
  const [products, posts] = await Promise.all([
    getPublishedProducts(),
    getPublishedBlogPosts(),
  ]);

  const staticRoutes = [
    "/",
    "/shop",
    "/about",
    "/contact",
    "/blog",
    "/search",
    "/track-order",
    "/faq",
    "/size-guide",
    "/shipping",
    "/returns",
    "/privacy",
    "/terms",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: route === "/" || route === "/shop" ? ("daily" as const) : ("weekly" as const),
    priority: route === "/" ? 1 : route === "/shop" ? 0.9 : 0.7,
  }));

  const productRoutes = products.map((product) => ({
    url: `${baseUrl}/shop/${product.slug}`,
    lastModified: new Date(product.updated_at),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const blogRoutes = posts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.updated_at),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...productRoutes, ...blogRoutes];
}
