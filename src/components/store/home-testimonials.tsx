"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import type { StorefrontReview } from "@/lib/data/fallback-catalog";
import { cn } from "cn";

export function HomeTestimonials({ reviews }: { reviews: StorefrontReview[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = reviews[activeIndex] ?? reviews[0];

  if (!active) return null;

  return (
    <section className="pikly-container py-20">
      <div className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs font-medium">
          <span className="size-1.5 rounded-full bg-black" aria-hidden />
          Testimonials
        </span>
        <h2 className="mt-4 font-heading text-3xl font-medium tracking-tight sm:text-5xl">
          The voice of quality
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
          Discover what verified customers across Bangladesh share about our
          fabrics, tailoring, and delivery experience.
        </p>
      </div>

      <div className="mx-auto mt-10 max-w-3xl">
        <div className="rounded-2xl bg-white p-8 ring-1 ring-border sm:p-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1 text-xs font-medium">
              <div className="flex items-center gap-0.5 text-amber-500">
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} className="size-3.5 fill-current" />
                ))}
              </div>
              <span className="ml-1 font-semibold">4.9/5</span>
            </div>
            <span className="font-heading text-xs font-bold tracking-[0.22em] text-muted-foreground">
              {active.brandLabel}
            </span>
          </div>

          <blockquote className="mt-8 text-center font-heading text-xl leading-relaxed font-medium text-foreground sm:text-2xl">
            “{active.quote}”
          </blockquote>

          <div className="mt-8 flex items-center justify-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-full bg-black text-xs font-semibold text-white">
              {active.authorName
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)}
            </div>
            <div className="text-left">
              <div className="text-sm font-medium text-foreground">
                {active.authorName}
              </div>
              <div className="text-xs text-muted-foreground">
                {active.authorRole}
              </div>
            </div>
          </div>
        </div>

        {/* 5-Tab Switcher */}
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {reviews.slice(0, 5).map((rev, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={rev.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={cn(
                  "rounded-xl px-3 py-3 text-center text-xs font-semibold tracking-wider transition-colors",
                  isActive
                    ? "bg-black text-white"
                    : "bg-white text-muted-foreground ring-1 ring-border hover:text-foreground"
                )}
              >
                {rev.brandLabel}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
