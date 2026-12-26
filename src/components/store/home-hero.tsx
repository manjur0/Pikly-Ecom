"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { cn } from "cn";

const HERO_SLIDES = [
  {
    src: "/images/editorial/hero-main.jpg",
    alt: "Structured black overcoat editorial",
  },
  {
    src: "/images/editorial/brand-story.jpg",
    alt: "Tailored autumn coats lookbook",
  },
  {
    src: "/images/editorial/collection-mens.jpg",
    alt: "Charcoal linen overshirt styling",
  },
  {
    src: "/images/editorial/collection-womens.jpg",
    alt: "Cream linen blazer ensemble",
  },
  {
    src: "/images/products/jacket.jpg",
    alt: "Structured trench jacket detail",
  },
  {
    src: "/images/products/overshirt.jpg",
    alt: "Relaxed linen overshirt packshot",
  },
  {
    src: "/images/editorial/collection-childrens.jpg",
    alt: "Junior linen capsule look",
  },
];

export function HomeHero({
  tag,
  title,
  subtitle,
  primaryLabel,
  primaryHref,
  secondaryLabel,
  secondaryHref,
}: {
  tag: string;
  title: string;
  subtitle: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeSlide = HERO_SLIDES[activeIndex] ?? HERO_SLIDES[0];

  return (
    <section className="relative flex min-h-[640px] flex-col justify-between overflow-hidden bg-black pt-24 pb-8 text-white lg:min-h-[720px]">
      <Image
        src={activeSlide.src}
        alt={activeSlide.alt}
        fill
        priority
        sizes="100vw"
        className="object-cover object-center transition-opacity duration-500"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/40 to-black/70"
      />

      {/* Centered Hero Copy */}
      <div className="pikly-container relative z-10 my-auto flex flex-col items-center py-12 text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/35 px-3.5 py-1 text-xs font-medium backdrop-blur-md"
        >
          <span className="size-1.5 rounded-full bg-white" aria-hidden />
          <span>{tag}</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.06 }}
          className="mt-5 max-w-2xl font-heading text-4xl leading-[1.05] font-medium tracking-tight sm:text-6xl"
        >
          {title}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.12 }}
          className="mt-4 max-w-md text-sm leading-relaxed text-white/80 sm:text-base"
        >
          {subtitle}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.18 }}
          className="mt-7 flex flex-wrap items-center justify-center gap-3"
        >
          <Button
            asChild
            className="h-10 rounded-full bg-white px-6 text-xs font-medium text-black hover:bg-white/90"
          >
            <Link href={primaryHref}>{primaryLabel}</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="h-10 rounded-full border-white/35 bg-white/10 px-6 text-xs font-medium text-white backdrop-blur-sm hover:bg-white/20 hover:text-white"
          >
            <Link href={secondaryHref}>{secondaryLabel}</Link>
          </Button>
        </motion.div>
      </div>

      {/* 7 Thumbnail Switchers at Bottom Center */}
      <div className="pikly-container relative z-10 flex justify-center">
        <div className="inline-flex items-center gap-1.5 rounded-2xl border border-white/15 bg-black/45 p-1.5 backdrop-blur-md">
          {HERO_SLIDES.map((slide, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={slide.alt}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Select hero look ${idx + 1}: ${slide.alt}`}
                className={cn(
                  "relative size-10 overflow-hidden rounded-lg transition-all sm:size-11",
                  active
                    ? "ring-2 ring-white ring-offset-1 ring-offset-black/60"
                    : "opacity-65 hover:opacity-100"
                )}
              >
                <Image
                  src={slide.src}
                  alt={slide.alt}
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
