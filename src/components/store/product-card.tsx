"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import type { StorefrontProduct } from "@/lib/data/fallback-catalog";
import { formatBDT } from "@/lib/format";

export function ProductCard({ product }: { product: StorefrontProduct }) {
  const primaryImage =
    product.images[0]?.path ?? "/images/products/overshirt.jpg";
  const secondaryImage = product.images[1]?.path ?? primaryImage;
  const [activeImage, setActiveImage] = useState<string | null>(null);
  const [isHovered, setIsHovered] = useState(false);

  const displayImage =
    activeImage ?? (isHovered ? secondaryImage : primaryImage);

  const swatchImages = [
    { label: "Charcoal", path: primaryImage },
    { label: "Sand", path: secondaryImage },
  ];

  return (
    <article
      className="group flex flex-col gap-3"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setActiveImage(null);
      }}
    >
      <Link
        href={`/shop/${product.slug}`}
        className="relative block overflow-hidden rounded-xl bg-card"
      >
        <AspectRatio ratio={4 / 4.4}>
          <Image
            src={displayImage}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, 360px"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </AspectRatio>

        {product.badge && (
          <Badge className="absolute top-3 left-3 rounded-full bg-black px-2.5 py-0.5 text-[11px] font-medium text-white hover:bg-black">
            {product.badge}
          </Badge>
        )}
      </Link>

      <div className="flex items-start justify-between gap-3 px-0.5">
        <div className="min-w-0 space-y-0.5">
          <Link
            href={`/shop/${product.slug}`}
            className="block truncate text-sm font-medium text-foreground hover:underline"
          >
            {product.name}
          </Link>
          <div className="flex items-center gap-2 text-xs">
            <span className="font-medium text-foreground">
              {formatBDT(product.price)}
            </span>
            {product.compare_price && product.compare_price > product.price && (
              <span className="text-muted-foreground line-through">
                {formatBDT(product.compare_price)}
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
          {swatchImages.map((swatch) => {
            const isSelected = displayImage === swatch.path;
            return (
              <button
                key={swatch.label}
                type="button"
                aria-label={`Preview ${swatch.label} variant of ${product.name}`}
                onClick={(e) => {
                  e.preventDefault();
                  setActiveImage(swatch.path);
                }}
                className={`relative size-6 overflow-hidden rounded-full bg-card ring-1 transition-all ${
                  isSelected
                    ? "ring-black ring-offset-1"
                    : "ring-border hover:ring-black/60"
                }`}
              >
                <Image
                  src={swatch.path}
                  alt={swatch.label}
                  fill
                  sizes="24px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      </div>
    </article>
  );
}
