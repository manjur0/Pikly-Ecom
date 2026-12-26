"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "cn";

export function HomeBrandStory() {
  const [isPlaying, setIsPlaying] = useState(true);

  return (
    <section className="relative flex min-h-[500px] items-center overflow-hidden bg-black py-20 text-white lg:min-h-[560px]">
      <Image
        src="/images/editorial/brand-story.jpg"
        alt="Pikly modern style heritage"
        fill
        sizes="100vw"
        className={cn(
          "object-cover transition-transform duration-[12000ms] ease-linear",
          isPlaying ? "scale-105" : "scale-100"
        )}
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/45 to-black/65"
      />

      <div className="pikly-container relative z-10 flex flex-col items-center text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/35 px-3.5 py-1 text-xs font-medium backdrop-blur-md">
          <span className="size-1.5 rounded-full bg-white" aria-hidden />
          Since 2014
        </span>
        <h2 className="mt-4 font-heading text-3xl font-medium tracking-tight sm:text-5xl">
          Defining modern style
        </h2>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-white/80">
          For over a decade, our studio has crafted durable, refined silhouettes
          from breathable natural textiles tailored to everyday life in Bangladesh.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button
            asChild
            className="h-10 rounded-full bg-white px-6 text-xs font-medium text-black hover:bg-white/90"
          >
            <Link href="/about">Read our story</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="h-10 rounded-full border-white/35 bg-white/10 px-6 text-xs font-medium text-white backdrop-blur-sm hover:bg-white/20 hover:text-white"
          >
            <Link href="/shop">Shop now</Link>
          </Button>
        </div>
      </div>

      {/* Bottom-left Pause / Play Motion Button */}
      <div className="pikly-container pointer-events-none absolute inset-x-0 bottom-6 z-10 flex justify-start">
        <button
          type="button"
          onClick={() => setIsPlaying((prev) => !prev)}
          aria-label={isPlaying ? "Pause background motion" : "Play background motion"}
          className="pointer-events-auto inline-flex size-9 items-center justify-center rounded-full bg-white text-black shadow-sm transition-transform hover:scale-105"
        >
          {isPlaying ? <Pause className="size-4" /> : <Play className="size-4" />}
        </button>
      </div>
    </section>
  );
}
