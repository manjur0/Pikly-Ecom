"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Heart,
  Minus,
  Plus,
  RefreshCw,
  Ruler,
  ShieldCheck,
  Sparkles,
  Truck,
  ZoomIn,
} from "lucide-react";
import { toast } from "sonner";
import { ProductCard } from "@/components/store/product-card";
import { useStoreShell } from "@/components/store/store-shell-context";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type {
  StorefrontProduct,
  StorefrontReview,
} from "@/lib/data/fallback-catalog";
import { formatBDT, getDiscountPercent } from "@/lib/format";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import { cn } from "cn";

const TRUST_CARDS = [
  {
    icon: ShieldCheck,
    title: "Trusted Quality",
    text: "Pre-shrunk natural cotton & flax linen inspected stitch-by-stitch.",
  },
  {
    icon: Truck,
    title: "Real Time Tracking",
    text: "24–48h Dhaka dispatch and nationwide tracking across Bangladesh.",
  },
  {
    icon: CheckCircle2,
    title: "Secure Payments",
    text: "Cash on Delivery at launch, with SSLCommerz & bKash support.",
  },
  {
    icon: RefreshCw,
    title: "Easy Returns",
    text: "7-day hassle-free size exchange and 30-day return eligibility.",
  },
];

export function ProductDetail({
  product,
  relatedProducts,
  reviews,
}: {
  product: StorefrontProduct;
  relatedProducts: StorefrontProduct[];
  reviews: StorefrontReview[];
}) {
  const router = useRouter();
  const { addToPreviewCart, wishlistSlugs, toggleWishlist } = useStoreShell();

  // Ensure 5 gallery thumbnails matching PRD spec
  const gallery = useMemo(() => {
    const base = product.images.map((img) => ({
      src: img.path,
      alt: img.alt ?? product.name,
    }));
    const extras = [
      { src: "/images/editorial/collection-mens.jpg", alt: `${product.name} editorial look` },
      { src: "/images/editorial/collection-womens.jpg", alt: `${product.name} studio styling` },
      { src: "/images/editorial/hero-main.jpg", alt: `${product.name} texture detail` },
    ];
    return [...base, ...extras].slice(0, 5);
  }, [product.images, product.name]);

  const colors = useMemo(
    () => Array.from(new Set(product.variants.map((v) => v.color))),
    [product.variants]
  );
  const sizes = useMemo(
    () => Array.from(new Set(product.variants.map((v) => v.size))),
    [product.variants]
  );

  const [activeThumb, setActiveThumb] = useState(0);
  const [selectedColor, setSelectedColor] = useState(colors[0] ?? "Charcoal");
  const [selectedSize, setSelectedSize] = useState(sizes[1] ?? sizes[0] ?? "M");
  const [qty, setQty] = useState(1);

  const activeVariant = useMemo(
    () =>
      product.variants.find(
        (v) => v.color === selectedColor && v.size === selectedSize
      ) ?? product.variants[0],
    [product.variants, selectedColor, selectedSize]
  );

  const unitPrice = activeVariant?.price_override ?? product.price;
  const stockCount = activeVariant?.stock ?? 0;
  const isOutOfStock = stockCount <= 0;
  const isWishlisted = wishlistSlugs.includes(product.slug);
  const discountPct = getDiscountPercent(unitPrice, product.compare_price);
  const activeImage = gallery[activeThumb] ?? gallery[0];

  function handleAddToBag() {
    if (isOutOfStock || !activeVariant) {
      toast.error("Selected variant is currently sold out.");
      return;
    }
    addToPreviewCart({
      variantId: activeVariant.id,
      productSlug: product.slug,
      name: product.name,
      size: activeVariant.size,
      color: activeVariant.color,
      unitPrice,
      image: gallery[0]?.src ?? "/images/products/overshirt.jpg",
      qty,
    });
  }

  function handleBuyNow() {
    if (isOutOfStock || !activeVariant) {
      toast.error("Selected variant is currently sold out.");
      return;
    }
    addToPreviewCart(
      {
        variantId: activeVariant.id,
        productSlug: product.slug,
        name: product.name,
        size: activeVariant.size,
        color: activeVariant.color,
        unitPrice,
        image: gallery[0]?.src ?? "/images/products/overshirt.jpg",
        qty,
      },
      { openDrawer: false }
    );
    router.push("/checkout");
  }

  return (
    <div className="pikly-container py-8 pb-24 md:py-12">
      <div className="grid gap-10 lg:grid-cols-12">
        {/* Left: Main Gallery with 5 Overlay Thumbnails */}
        <div className="lg:col-span-7">
          <div className="relative overflow-hidden rounded-2xl bg-card">
            <AspectRatio ratio={4 / 4.6}>
              <Image
                src={activeImage.src}
                alt={activeImage.alt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 640px"
                className="object-cover"
              />
            </AspectRatio>

            {product.badge && (
              <Badge className="absolute top-4 left-4 rounded-full bg-black px-3 py-1 text-xs text-white hover:bg-black">
                {product.badge}
              </Badge>
            )}

            <Dialog>
              <DialogTrigger asChild>
                <Button
                  type="button"
                  variant="secondary"
                  size="icon-sm"
                  aria-label="Zoom product image"
                  className="absolute top-4 right-4 rounded-full bg-white/90 text-black hover:bg-white"
                >
                  <ZoomIn className="size-4" />
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-3xl bg-background p-2">
                <DialogHeader className="sr-only">
                  <DialogTitle>{product.name}</DialogTitle>
                  <DialogDescription>Enlarged product view</DialogDescription>
                </DialogHeader>
                <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-card">
                  <Image
                    src={activeImage.src}
                    alt={activeImage.alt}
                    fill
                    sizes="800px"
                    className="object-cover"
                  />
                </div>
              </DialogContent>
            </Dialog>

            {/* 5 Overlay Thumbnails Inside Gallery */}
            <div className="absolute inset-x-0 bottom-4 flex justify-center px-4">
              <div className="inline-flex items-center gap-1.5 rounded-2xl bg-black/45 p-1.5 backdrop-blur-md">
                {gallery.map((thumb, idx) => (
                  <button
                    key={`${thumb.src}-${idx}`}
                    type="button"
                    onClick={() => setActiveThumb(idx)}
                    aria-label={`View gallery image ${idx + 1}`}
                    className={cn(
                      "relative size-11 overflow-hidden rounded-lg transition-all sm:size-12",
                      idx === activeThumb
                        ? "ring-2 ring-white ring-offset-1 ring-offset-black/60"
                        : "opacity-65 hover:opacity-100"
                    )}
                  >
                    <Image
                      src={thumb.src}
                      alt={thumb.alt}
                      fill
                      sizes="52px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Product Info & Controls */}
        <div className="space-y-6 lg:col-span-5">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href="/shop">Shop</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                {product.category ? (
                  <BreadcrumbLink asChild>
                    <Link href={`/shop?category=${product.category.slug}`}>
                      {product.category.name}
                    </Link>
                  </BreadcrumbLink>
                ) : (
                  <BreadcrumbPage>Collection</BreadcrumbPage>
                )}
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <div className="space-y-2">
            <h1 className="font-heading text-3xl font-medium tracking-tight sm:text-4xl">
              {product.name}
            </h1>
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-heading text-2xl font-semibold">
                {formatBDT(unitPrice)}
              </span>
              {product.compare_price && product.compare_price > unitPrice && (
                <>
                  <span className="text-base text-muted-foreground line-through">
                    {formatBDT(product.compare_price)}
                  </span>
                  {discountPct && (
                    <Badge variant="secondary" className="rounded-full text-xs">
                      Save {discountPct}%
                    </Badge>
                  )}
                </>
              )}
            </div>
          </div>

          {product.description && (
            <div
              className="prose prose-sm max-w-none text-sm leading-relaxed text-muted-foreground"
              dangerouslySetInnerHTML={{
                __html: sanitizeRichHtml(product.description),
              }}
            />
          )}

          {/* Color Selector */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-foreground">
                Color: <span className="text-muted-foreground">{selectedColor}</span>
              </span>
            </div>
            <ToggleGroup
              type="single"
              value={selectedColor}
              onValueChange={(val) => val && setSelectedColor(val)}
              className="justify-start gap-2"
            >
              {colors.map((color) => (
                <ToggleGroupItem
                  key={color}
                  value={color}
                  className="h-9 rounded-full border border-border bg-white px-4 text-xs font-medium data-[state=on]:border-black data-[state=on]:bg-black data-[state=on]:text-white"
                >
                  {color}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>

          {/* Size Selector + Size Guide */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-foreground">
                Size: <span className="text-muted-foreground">{selectedSize}</span>
              </span>

              <Dialog>
                <DialogTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
                  >
                    <Ruler className="size-3.5" />
                    Size guide
                  </button>
                </DialogTrigger>
                <DialogContent className="bg-background">
                  <DialogHeader>
                    <DialogTitle className="font-heading text-xl">
                      Pikly Size Guide
                    </DialogTitle>
                    <DialogDescription>
                      Standard garment measurements in inches (relaxed tailored fit).
                    </DialogDescription>
                  </DialogHeader>
                  <div className="overflow-x-auto text-xs">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-border text-muted-foreground">
                          <th className="py-2 font-medium">Size</th>
                          <th className="py-2 font-medium">Chest</th>
                          <th className="py-2 font-medium">Length</th>
                          <th className="py-2 font-medium">Shoulder</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/60">
                        <tr>
                          <td className="py-2 font-medium">S</td>
                          <td className="py-2">38–40&quot;</td>
                          <td className="py-2">27&quot;</td>
                          <td className="py-2">17.5&quot;</td>
                        </tr>
                        <tr>
                          <td className="py-2 font-medium">M</td>
                          <td className="py-2">40–42&quot;</td>
                          <td className="py-2">28&quot;</td>
                          <td className="py-2">18.5&quot;</td>
                        </tr>
                        <tr>
                          <td className="py-2 font-medium">L</td>
                          <td className="py-2">42–44&quot;</td>
                          <td className="py-2">29&quot;</td>
                          <td className="py-2">19.5&quot;</td>
                        </tr>
                        <tr>
                          <td className="py-2 font-medium">XL</td>
                          <td className="py-2">44–46&quot;</td>
                          <td className="py-2">30&quot;</td>
                          <td className="py-2">20.5&quot;</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <ToggleGroup
              type="single"
              value={selectedSize}
              onValueChange={(val) => val && setSelectedSize(val)}
              className="justify-start gap-2"
            >
              {sizes.map((size) => {
                const variantForSize = product.variants.find(
                  (v) => v.color === selectedColor && v.size === size
                );
                const soldOut = !variantForSize || variantForSize.stock <= 0;
                return (
                  <ToggleGroupItem
                    key={size}
                    value={size}
                    disabled={soldOut}
                    className="h-9 min-w-11 rounded-full border border-border bg-white px-3.5 text-xs font-medium data-[state=on]:border-black data-[state=on]:bg-black data-[state=on]:text-white disabled:line-through disabled:opacity-40"
                  >
                    {size}
                  </ToggleGroupItem>
                );
              })}
            </ToggleGroup>

            <p className="text-xs text-muted-foreground">
              {isOutOfStock
                ? "Selected combination is sold out."
                : stockCount <= 5
                  ? `Only ${stockCount} left in stock`
                  : "In stock · Dispatches within 24 hours"}
            </p>
          </div>

          {/* Quantity + Action Buttons */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center gap-3">
              <div className="inline-flex h-11 items-center rounded-full border border-border bg-white px-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                  aria-label="Decrease quantity"
                >
                  <Minus className="size-3.5" />
                </Button>
                <span className="w-8 text-center text-sm font-medium">{qty}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={() =>
                    setQty((prev) => Math.min(Math.max(stockCount, 1), prev + 1))
                  }
                  aria-label="Increase quantity"
                >
                  <Plus className="size-3.5" />
                </Button>
              </div>

              <Button
                type="button"
                disabled={isOutOfStock}
                onClick={handleAddToBag}
                className="h-11 flex-1 text-sm"
              >
                {isOutOfStock ? "Sold out" : "Add to bag"}
              </Button>

              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => toggleWishlist(product.slug, product.name, product.id)}
                aria-label="Toggle wishlist"
                className="size-11 shrink-0 rounded-full bg-white"
              >
                <Heart
                  className={cn(
                    "size-4",
                    isWishlisted && "fill-black text-black"
                  )}
                />
              </Button>
            </div>

            <Button
              type="button"
              variant="secondary"
              disabled={isOutOfStock}
              onClick={handleBuyNow}
              className="h-11 w-full bg-card text-sm hover:bg-card/80"
            >
              Buy now · Cash on Delivery
            </Button>
          </div>

          {/* Material / Care / Warranty Accordion */}
          <Accordion type="single" collapsible defaultValue="material" className="pt-2">
            <AccordionItem value="material">
              <AccordionTrigger className="text-sm font-medium">
                <span className="inline-flex items-center gap-2">
                  <Sparkles className="size-4 text-muted-foreground" />
                  Material &amp; Craft
                </span>
              </AccordionTrigger>
              <AccordionContent className="text-xs leading-relaxed text-muted-foreground">
                {product.material ?? "100% breathable natural woven fabric."}
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="care">
              <AccordionTrigger className="text-sm font-medium">
                <span className="inline-flex items-center gap-2">
                  <RefreshCw className="size-4 text-muted-foreground" />
                  Care Instructions
                </span>
              </AccordionTrigger>
              <AccordionContent className="text-xs leading-relaxed text-muted-foreground">
                {product.care ?? "Cold gentle wash, hang dry in shade."}
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="warranty">
              <AccordionTrigger className="text-sm font-medium">
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="size-4 text-muted-foreground" />
                  Exchange &amp; Guarantee
                </span>
              </AccordionTrigger>
              <AccordionContent className="text-xs leading-relaxed text-muted-foreground">
                {product.warranty ?? "7-day easy size exchange across Bangladesh."}
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>

      {/* 4 Trust Cards */}
      <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {TRUST_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="rounded-2xl bg-card/80 p-5 ring-1 ring-border/60"
            >
              <Icon className="size-5 text-foreground" />
              <h2 className="mt-3 font-heading text-base font-medium">
                {card.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {card.text}
              </p>
            </div>
          );
        })}
      </div>

      {/* Verified Reviews */}
      <section className="mt-16 border-t border-border/70 pt-12">
        <h2 className="font-heading text-2xl font-medium tracking-tight">
          Customer feedback
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {reviews.slice(0, 3).map((rev) => (
            <article
              key={rev.id}
              className="rounded-2xl bg-white p-6 ring-1 ring-border/70"
            >
              <div className="text-xs font-semibold text-foreground">
                {rev.rating}.0 / 5.0 ★
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                “{rev.quote}”
              </p>
              <div className="mt-4 text-xs font-medium text-foreground">
                {rev.authorName} ·{" "}
                <span className="font-normal text-muted-foreground">
                  {rev.authorRole}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 border-t border-border/70 pt-12">
          <div className="flex items-end justify-between">
            <h2 className="font-heading text-2xl font-medium tracking-tight">
              You may also like
            </h2>
            <Link
              href="/shop"
              className="text-xs font-medium underline underline-offset-4"
            >
              View all
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Bottom Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-border bg-background/95 px-4 py-3 backdrop-blur-md md:hidden">
        <div>
          <div className="line-clamp-1 text-xs font-medium">{product.name}</div>
          <div className="font-heading text-sm font-semibold">
            {formatBDT(unitPrice)}
          </div>
        </div>
        <Button
          type="button"
          disabled={isOutOfStock}
          onClick={handleAddToBag}
          className="h-10 px-6 text-xs"
        >
          {isOutOfStock ? "Sold out" : "Add to bag"}
        </Button>
      </div>
    </div>
  );
}
