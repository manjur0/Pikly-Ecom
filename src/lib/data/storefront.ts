import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import {
  FALLBACK_BLOG_POSTS,
  FALLBACK_CATEGORIES,
  FALLBACK_PRODUCTS,
  FALLBACK_REVIEWS,
  FALLBACK_SITE_CONTENT,
  type BlogPostRow,
  type CategoryRow,
  type StorefrontProduct,
  type StorefrontReview,
  type StorefrontSiteContent,
} from "./fallback-catalog";

function resolveImagePath(path: string | null | undefined, fallback: string): string {
  if (!path) return fallback;
  // Seeded paths before Storage upload start with /images/placeholders/ -> map to real local assets
  if (path.startsWith("/images/placeholders/")) {
    return fallback;
  }
  return path;
}

export async function getStorefrontCategories(): Promise<CategoryRow[]> {
  "use cache";
  cacheTag("categories");
  cacheLife("minutes");

  const supabase = createPublicClient();
  if (!supabase) return FALLBACK_CATEGORIES;

  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error || !data || data.length === 0) {
    return FALLBACK_CATEGORIES;
  }

  return data;
}

export async function getPublishedProducts(): Promise<StorefrontProduct[]> {
  "use cache";
  cacheTag("products");
  cacheLife("minutes");

  const supabase = createPublicClient();
  if (!supabase) return FALLBACK_PRODUCTS;

  const [productsRes, categoriesRes, imagesRes, variantsRes] = await Promise.all([
    supabase
      .from("products")
      .select("*")
      .eq("status", "published")
      .order("created_at", { ascending: false }),
    supabase
      .from("categories")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
    supabase
      .from("product_images")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase.from("product_variants").select("*"),
  ]);

  if (productsRes.error || !productsRes.data || productsRes.data.length === 0) {
    return FALLBACK_PRODUCTS;
  }

  const categoryMap = new Map(
    (categoriesRes.data ?? []).map((cat) => [cat.id, cat])
  );
  const imagesByProduct = new Map<string, typeof imagesRes.data>();
  (imagesRes.data ?? []).forEach((img) => {
    const list = imagesByProduct.get(img.product_id) ?? [];
    list.push(img);
    imagesByProduct.set(img.product_id, list);
  });
  const variantsByProduct = new Map<string, typeof variantsRes.data>();
  (variantsRes.data ?? []).forEach((variant) => {
    const list = variantsByProduct.get(variant.product_id) ?? [];
    list.push(variant);
    variantsByProduct.set(variant.product_id, list);
  });

  return productsRes.data.map((product) => {
    const fallbackMatch = FALLBACK_PRODUCTS.find((p) => p.slug === product.slug);
    const rawImages = imagesByProduct.get(product.id) ?? [];
    const normalizedImages =
      rawImages.length > 0
        ? rawImages.map((img, i) => ({
            ...img,
            path: resolveImagePath(
              img.path,
              fallbackMatch?.images[i]?.path ?? "/images/products/overshirt.jpg"
            ),
          }))
        : (fallbackMatch?.images ?? []);

    return {
      ...product,
      price: Number(product.price),
      compare_price:
        product.compare_price !== null ? Number(product.compare_price) : null,
      category: product.category_id
        ? (categoryMap.get(product.category_id) ?? null)
        : null,
      images: normalizedImages,
      variants: (variantsByProduct.get(product.id) ?? []).map((v) => ({
        ...v,
        price_override:
          v.price_override !== null ? Number(v.price_override) : null,
      })),
    };
  });
}

export async function getProductBySlug(
  slug: string
): Promise<StorefrontProduct | null> {
  const products = await getPublishedProducts();
  return products.find((p) => p.slug === slug) ?? null;
}

export async function getPublishedBlogPosts(): Promise<BlogPostRow[]> {
  "use cache";
  cacheTag("blog");
  cacheLife("minutes");

  const supabase = createPublicClient();
  if (!supabase) return FALLBACK_BLOG_POSTS;

  const { data, error } = await supabase
    .from("blog_posts")
    .select("*")
    .eq("status", "published")
    .order("published_at", { ascending: false });

  if (error || !data || data.length === 0) {
    return FALLBACK_BLOG_POSTS;
  }

  return data.map((post, idx) => ({
    ...post,
    cover:
      post.cover ??
      FALLBACK_BLOG_POSTS[idx % FALLBACK_BLOG_POSTS.length]?.cover ??
      "/images/editorial/hero-main.jpg",
  }));
}

export async function getBlogPostBySlug(
  slug: string
): Promise<BlogPostRow | null> {
  const posts = await getPublishedBlogPosts();
  return posts.find((post) => post.slug === slug) ?? null;
}

export async function getFeaturedReviews(): Promise<StorefrontReview[]> {
  "use cache";
  cacheTag("reviews");
  cacheLife("minutes");

  const supabase = createPublicClient();
  if (!supabase) return FALLBACK_REVIEWS;

  const { data, error } = await supabase
    .from("reviews")
    .select("id, rating, body")
    .eq("status", "approved")
    .eq("is_featured", true)
    .order("created_at", { ascending: false })
    .limit(5);

  if (error || !data || data.length === 0) {
    return FALLBACK_REVIEWS;
  }

  return data.map((rev, idx) => ({
    id: rev.id,
    authorName: FALLBACK_REVIEWS[idx % FALLBACK_REVIEWS.length].authorName,
    authorRole: "Verified Buyer",
    brandLabel: FALLBACK_REVIEWS[idx % FALLBACK_REVIEWS.length].brandLabel,
    rating: rev.rating,
    quote: rev.body,
  }));
}

export async function getSiteContent(): Promise<StorefrontSiteContent> {
  "use cache";
  cacheTag("content");
  cacheLife("minutes");

  const supabase = createPublicClient();
  if (!supabase) return FALLBACK_SITE_CONTENT;

  const { data, error } = await supabase
    .from("site_content")
    .select("key, value");

  if (error || !data || data.length === 0) {
    return FALLBACK_SITE_CONTENT;
  }

  const map = new Map(data.map((row) => [row.key, row.value as Record<string, unknown>]));
  const announcement = map.get("announcement_bar");
  const hero = map.get("hero");
  const contact = map.get("contact");

  return {
    announcementText:
      typeof announcement?.text === "string"
        ? announcement.text
        : FALLBACK_SITE_CONTENT.announcementText,
    hero: {
      tag:
        typeof hero?.tag === "string"
          ? hero.tag
          : FALLBACK_SITE_CONTENT.hero.tag,
      title:
        typeof hero?.title === "string"
          ? hero.title
          : FALLBACK_SITE_CONTENT.hero.title,
      subtitle:
        typeof hero?.subtitle === "string"
          ? hero.subtitle
          : FALLBACK_SITE_CONTENT.hero.subtitle,
      primaryLabel: FALLBACK_SITE_CONTENT.hero.primaryLabel,
      primaryHref: FALLBACK_SITE_CONTENT.hero.primaryHref,
      secondaryLabel: FALLBACK_SITE_CONTENT.hero.secondaryLabel,
      secondaryHref: FALLBACK_SITE_CONTENT.hero.secondaryHref,
    },
    contact: {
      email:
        typeof contact?.email === "string"
          ? contact.email
          : FALLBACK_SITE_CONTENT.contact.email,
      phone:
        typeof contact?.phone === "string"
          ? contact.phone
          : FALLBACK_SITE_CONTENT.contact.phone,
      address:
        typeof contact?.address === "string"
          ? contact.address
          : FALLBACK_SITE_CONTENT.contact.address,
    },
  };
}
