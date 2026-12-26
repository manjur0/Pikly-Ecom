import Image from "next/image";
import { Feather, Layers, ShieldCheck, Sparkles, Sun, Wind } from "lucide-react";

const FEATURES = [
  {
    title: "Everyday Comfort",
    description:
      "Soft, breathable natural textiles built to keep you cool from humid mornings to evening outings.",
    tags: ["All-day ease", "Soft finish", "Relaxed fit"],
    icon: Wind,
    images: ["/images/products/overshirt.jpg", "/images/products/boxy-tee.jpg"],
  },
  {
    title: "Modern Silhouettes",
    description:
      "Thoughtfully structured drapes and clean tailoring that stay sharp without feeling restrictive.",
    tags: ["Clean cut", "Tailored drape", "Balanced"],
    icon: Layers,
    images: ["/images/editorial/collection-mens.jpg", "/images/products/blazer.jpg"],
  },
  {
    title: "Effortless Styling",
    description:
      "Neutral monochrome and earth palettes engineered to mix and match across your entire closet.",
    tags: ["Versatile", "Mix & match", "Minimalist"],
    icon: Sparkles,
    images: ["/images/editorial/collection-womens.jpg", "/images/products/trouser.jpg"],
  },
  {
    title: "Daily Essentials",
    description:
      "High-rotation wardrobe staples you reach for weekly, crafted with reinforced seams and durable trims.",
    tags: ["Heavyweight", "Pre-shrunk", "Durable"],
    icon: ShieldCheck,
    images: ["/images/products/hoodie.jpg", "/images/products/jacket.jpg"],
  },
  {
    title: "Wearable Design",
    description:
      "Functional pockets, matte horn buttons, and lightweight construction tailored for Dhaka living.",
    tags: ["Breathable", "Practical", "Lightweight"],
    icon: Sun,
    images: ["/images/editorial/brand-story.jpg", "/images/products/overshirt.jpg"],
  },
  {
    title: "Clean Aesthetic",
    description:
      "Uncluttered details and quiet confidence that elevate workdays, weekends, and festive evenings.",
    tags: ["Timeless", "Understated", "Refined"],
    icon: Feather,
    images: ["/images/editorial/hero-main.jpg", "/images/editorial/collection-childrens.jpg"],
  },
];

export function HomeFeatures() {
  return (
    <section className="pikly-container py-20">
      <div className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs font-medium">
          <span className="size-1.5 rounded-full bg-black" aria-hidden />
          What defines our wear
        </span>
        <h2 className="mt-4 font-heading text-3xl font-medium tracking-tight sm:text-5xl">
          Where style meets ease
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
          Six pillars behind every Pikly garment—from European flax linen to
          260 GSM ring-spun cotton.
        </p>
      </div>

      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature) => {
          const Icon = feature.icon;
          return (
            <article
              key={feature.title}
              className="flex flex-col rounded-2xl bg-white p-5 ring-1 ring-border/70"
            >
              {/* Dual Tilted Overlapping Photos */}
              <div className="relative flex h-44 items-center justify-center overflow-hidden rounded-xl bg-card px-6">
                <div className="relative h-32 w-24 -translate-x-3 -rotate-6 overflow-hidden rounded-xl bg-white shadow-md ring-1 ring-black/5">
                  <Image
                    src={feature.images[0]}
                    alt={`${feature.title} detail 1`}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </div>
                <div className="relative h-32 w-24 translate-x-3 rotate-6 overflow-hidden rounded-xl bg-white shadow-md ring-1 ring-black/5">
                  <Image
                    src={feature.images[1]}
                    alt={`${feature.title} detail 2`}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </div>
              </div>

              <h3 className="mt-5 font-heading text-lg font-medium text-foreground">
                {feature.title}
              </h3>
              <p className="mt-1.5 flex-1 text-xs leading-relaxed text-muted-foreground">
                {feature.description}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-1.5 pt-2">
                {feature.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 rounded-full bg-card px-2.5 py-1 text-[11px] font-medium text-foreground/85"
                  >
                    <Icon className="size-3 text-muted-foreground" />
                    {tag}
                  </span>
                ))}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
