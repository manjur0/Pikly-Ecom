import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/json-ld";
import { ProductDetail } from "@/components/store/product-detail";
import {
  getFeaturedReviews,
  getProductBySlug,
  getPublishedProducts,
} from "@/lib/data/storefront";
import { getSiteUrl } from "@/lib/supabase/env";

export async function generateStaticParams() {
  const products = await getPublishedProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return { title: "Product not found" };
  }
  const image = product.images[0]?.path ?? "/images/products/overshirt.jpg";
  return {
    title: product.name,
    description: product.description ?? undefined,
    openGraph: {
      title: `${product.name} | Pikly`,
      description: product.description ?? undefined,
      images: [{ url: image, alt: product.name }],
    },
  };
}

export default async function SingleProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, allProducts, reviews] = await Promise.all([
    getProductBySlug(slug),
    getPublishedProducts(),
    getFeaturedReviews(),
  ]);

  if (!product) {
    notFound();
  }

  const relatedProducts = allProducts
    .filter(
      (item) =>
        item.id !== product.id &&
        (item.category_id === product.category_id || !product.category_id)
    )
    .slice(0, 3);

  const siteUrl = getSiteUrl().replace(/\/$/, "");
  const inStock = product.variants.some((v) => v.stock > 0);
  const primaryImage = product.images[0]?.path ?? "/images/products/overshirt.jpg";

  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          description: product.description ?? "",
          image: `${siteUrl}${primaryImage}`,
          brand: { "@type": "Brand", name: "Pikly" },
          offers: {
            "@type": "Offer",
            priceCurrency: "BDT",
            price: product.price,
            availability: inStock
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
            url: `${siteUrl}/shop/${product.slug}`,
          },
        }}
      />
      <ProductDetail
        product={product}
        relatedProducts={relatedProducts}
        reviews={reviews}
      />
    </main>
  );
}
