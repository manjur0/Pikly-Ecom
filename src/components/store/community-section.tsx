"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const COMMUNITY_SLIDES = [
  {
    src: "/images/editorial/collection-mens.jpg",
    alt: "Pikly menswear silhouette in Dhaka daylight",
  },
  {
    src: "/images/editorial/collection-womens.jpg",
    alt: "Pikly tailored linen blazer lookbook",
  },
  {
    src: "/images/editorial/hero-main.jpg",
    alt: "Pikly monochrome outerwear editorial",
  },
  {
    src: "/images/editorial/brand-story.jpg",
    alt: "Pikly modern outerwear duo",
  },
  {
    src: "/images/editorial/collection-childrens.jpg",
    alt: "Pikly junior linen essential look",
  },
  {
    src: "/images/products/overshirt.jpg",
    alt: "Pikly relaxed linen overshirt detail",
  },
  {
    src: "/images/products/jacket.jpg",
    alt: "Pikly structured trench silhouette",
  },
];

export function CommunitySection() {
  const [centerIndex, setCenterIndex] = useState(3);

  function shift(delta: number) {
    setCenterIndex(
      (prev) => (prev + delta + COMMUNITY_SLIDES.length) % COMMUNITY_SLIDES.length
    );
  }

  const visibleOffsets = [-3, -2, -1, 0, 1, 2, 3];

  return (
    <section className="overflow-hidden bg-background py-20 sm:py-24">
      <div className="pikly-container text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs font-medium text-foreground">
          <span className="size-1.5 rounded-full bg-black" aria-hidden />
          Community
        </span>
        <h2 className="mt-4 font-heading text-3xl font-medium tracking-tight sm:text-5xl">
          See our community
          <br />
          in modern silhouettes
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
          Explore everyday styling from Dhaka to Chattogram—real fits styled
          effortlessly from morning to evening.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button asChild className="h-10 px-6">
            <Link href="/shop">See collections</Link>
          </Button>
          <Button asChild variant="outline" className="h-10 bg-background px-6">
            <Link href="/contact">Contact us</Link>
          </Button>
        </div>
      </div>

      {/* Curved 3D Perspective Showcase */}
      <div className="relative mx-auto mt-12 max-w-[1360px] px-4">
        <div
          className="flex items-center justify-center gap-3 sm:gap-5"
          style={{ perspective: "1200px" }}
        >
          {visibleOffsets.map((offset) => {
            const idx =
              (centerIndex + offset + COMMUNITY_SLIDES.length) %
              COMMUNITY_SLIDES.length;
            const slide = COMMUNITY_SLIDES[idx];
            const absOffset = Math.abs(offset);

            const rotateY = offset * -14;
            const scale = absOffset === 0 ? 1 : absOffset === 1 ? 0.92 : absOffset === 2 ? 0.88 : 0.84;
            const translateZ = absOffset * -32;

            return (
              <button
                key={`${offset}-${idx}`}
                type="button"
                onClick={() => setCenterIndex(idx)}
                aria-label={`View community look ${idx + 1}`}
                className={`relative shrink-0 overflow-hidden rounded-2xl bg-card transition-all duration-500 ${
                  absOffset === 3 ? "hidden md:block" : ""
                } ${absOffset === 2 ? "hidden sm:block" : ""}`}
                style={{
                  width: absOffset === 0 ? "210px" : "176px",
                  height: absOffset === 0 ? "280px" : "248px",
                  transform: `perspective(1200px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                }}
              >
                <Image
                  src={slide.src}
                  alt={slide.alt}
                  fill
                  sizes="220px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => shift(-1)}
            aria-label="Previous community photo"
            className="bg-background"
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => shift(1)}
            aria-label="Next community photo"
            className="bg-background"
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>
    </section>
  );
}
