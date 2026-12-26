"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatBDT } from "@/lib/format";
import { cn } from "cn";

interface CollectionBlockSpec {
  slug: string;
  tag: string;
  title: string;
  description: string;
  minPrice: number;
  maxPrice: number;
  images: { src: string; alt: string }[];
  imageRight?: boolean;
}

const COLLECTIONS: CollectionBlockSpec[] = [
  {
    slug: "mens",
    tag: "Men",
    title: "Premium modern collection for men",
    description:
      "Elevated shirts, relaxed overshirts, and structured wide-leg trousers tailored for daily movement.",
    minPrice: 1150,
    maxPrice: 4850,
    images: [
      { src: "/images/editorial/collection-mens.jpg", alt: "Men's charcoal linen overshirt" },
      { src: "/images/products/overshirt.jpg", alt: "Men's studio overshirt" },
      { src: "/images/products/jacket.jpg", alt: "Men's structured trench" },
    ],
  },
  {
    slug: "womens",
    tag: "Women",
    title: "Modern daily wear for women",
    description:
      "Fluid poplin dresses, unlined linen blazers, and crisp silhouettes built for effortless layering.",
    minPrice: 990,
    maxPrice: 4250,
    imageRight: true,
    images: [
      { src: "/images/editorial/collection-womens.jpg", alt: "Women's tailored linen blazer" },
      { src: "/images/products/trouser.jpg", alt: "Women's wide trouser" },
      { src: "/images/products/hoodie.jpg", alt: "Women's knit essential" },
    ],
  },
  {
    slug: "childrens",
    tag: "Children",
    title: "Modern easy styles for children",
    description:
      "Soft organic cotton and breathable linen staples designed for comfort and active play.",
    minPrice: 950,
    maxPrice: 1650,
    images: [
      { src: "/images/editorial/collection-childrens.jpg", alt: "Children's linen shirt lookbook" },
      { src: "/images/products/boxy-tee.jpg", alt: "Junior everyday tee" },
      { src: "/images/products/hoodie.jpg", alt: "Junior French terry hoodie" },
    ],
  },
];

function CollectionCard({ block }: { block: CollectionBlockSpec }) {
  const [slideIdx, setSlideIdx] = useState(0);
  const current = block.images[slideIdx] ?? block.images[0];

  const imagePane = (
    <div className="relative min-h-[360px] overflow-hidden rounded-2xl bg-card sm:min-h-[440px]">
      <Image
        src={current.src}
        alt={current.alt}
        fill
        sizes="(max-width: 1024px) 100vw, 540px"
        className="object-cover transition-all duration-500"
      />
      <div className="absolute inset-x-0 bottom-4 flex justify-center">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-black/45 px-3 py-1.5 backdrop-blur-md">
          {block.images.map((img, i) => (
            <button
              key={img.alt}
              type="button"
              onClick={() => setSlideIdx(i)}
              aria-label={`View ${block.tag} look ${i + 1}`}
              className={cn(
                "h-1.5 rounded-full transition-all",
                i === slideIdx ? "w-5 bg-white" : "w-1.5 bg-white/50 hover:bg-white/80"
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );

  const contentPane = (
    <div className="flex flex-col justify-center rounded-2xl bg-white p-8 ring-1 ring-border/60 sm:p-12">
      <div>
        <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs font-medium text-foreground">
          <span className="size-1.5 rounded-full bg-black" aria-hidden />
          {block.tag}
        </span>
      </div>
      <h3 className="mt-4 font-heading text-2xl font-medium tracking-tight sm:text-3xl">
        {block.title}
      </h3>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        {block.description}
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-card/70 px-4 py-3">
        <div>
          <span className="block text-[11px] uppercase tracking-wider text-muted-foreground">
            Price range
          </span>
          <span className="font-heading text-sm font-semibold text-foreground">
            {formatBDT(block.minPrice)} – {formatBDT(block.maxPrice)}
          </span>
        </div>
        <Button asChild size="sm" className="h-9 px-5 text-xs">
          <Link href={`/shop?category=${block.slug}`}>
            See collection
            <ArrowRight className="ml-1.5 size-3.5" />
          </Link>
        </Button>
      </div>
    </div>
  );

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {block.imageRight ? (
        <>
          <div className="order-2 lg:order-1">{contentPane}</div>
          <div className="order-1 lg:order-2">{imagePane}</div>
        </>
      ) : (
        <>
          {imagePane}
          {contentPane}
        </>
      )}
    </div>
  );
}

export function HomeCollections() {
  return (
    <section className="pikly-container py-20">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs font-medium">
            <span className="size-1.5 rounded-full bg-black" aria-hidden />
            Collections
          </span>
          <h2 className="mt-3 font-heading text-3xl font-medium tracking-tight sm:text-4xl">
            Modern collections
            <br />
            defined by simplicity
          </h2>
        </div>
        <Button asChild className="h-10 w-fit px-6 text-xs">
          <Link href="/shop">View all items</Link>
        </Button>
      </div>

      <div className="mt-10 space-y-6">
        {COLLECTIONS.map((block) => (
          <CollectionCard key={block.slug} block={block} />
        ))}
      </div>
    </section>
  );
}
