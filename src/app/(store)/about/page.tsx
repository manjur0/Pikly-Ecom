import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About",
  description:
    "Discover Pikly's design philosophy, natural fabrics, and craftsmanship in Bangladesh.",
};

const PARTNER_MARKS = [
  "LOOKBOOK",
  "DHAKA EDIT",
  "ATELIER",
  "VOGUE STUDIO",
  "MODA",
  "CRAFT HOUSE",
];

const STATS = [
  { value: "18,000+", label: "Pieces crafted" },
  { value: "98.4%", label: "Customer satisfaction" },
  { value: "42", label: "Timeless styles" },
  { value: "12,000+", label: "Community members" },
];

export default function AboutPage() {
  return (
    <main>
      {/* Hero */}
      <section className="relative flex min-h-[460px] items-end overflow-hidden bg-black pt-24 pb-14 text-white">
        <Image
          src="/images/editorial/hero-main.jpg"
          alt="Pikly studio heritage"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/45 to-black/55"
        />
        <div className="pikly-container relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/40 px-3.5 py-1 text-xs font-medium backdrop-blur-md">
            <span className="size-1.5 rounded-full bg-white" aria-hidden />
            About · Our story
          </span>
          <h1 className="mt-4 font-heading text-4xl font-medium tracking-tight sm:text-6xl">
            Quiet confidence in every stitch.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-white/80 sm:text-base">
            Founded in Dhaka with a simple conviction: everyday garments should
            feel effortless, breathe naturally, and last across seasons.
          </p>
        </div>
      </section>

      {/* Rating & Partner Marquee */}
      <section className="border-b border-border/70 bg-white py-10">
        <div className="pikly-container flex flex-col items-center justify-between gap-6 md:flex-row">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-0.5 text-amber-500">
              {Array.from({ length: 5 }, (_, i) => (
                <Star key={i} className="size-4 fill-current" />
              ))}
            </div>
            <span className="text-sm font-medium">
              4.9/5 <span className="text-muted-foreground">across 1,200+ orders</span>
            </span>
          </div>

          <div className="relative w-full max-w-xl overflow-hidden">
            <div className="pikly-marquee flex w-max items-center gap-10 whitespace-nowrap font-heading text-xs font-bold tracking-[0.25em] text-muted-foreground">
              {[...PARTNER_MARKS, ...PARTNER_MARKS].map((brand, idx) => (
                <span key={`${brand}-${idx}`}>{brand}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Brand Statement */}
      <section className="pikly-container py-20">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="relative min-h-[380px] overflow-hidden rounded-2xl bg-card lg:col-span-6">
            <Image
              src="/images/editorial/collection-womens.jpg"
              alt="Tailored linen silhouette from Pikly"
              fill
              sizes="(max-width: 1024px) 100vw, 560px"
              className="object-cover"
            />
          </div>
          <div className="space-y-5 lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs font-medium">
              <span className="size-1.5 rounded-full bg-black" aria-hidden />
              Philosophy
            </span>
            <h2 className="font-heading text-3xl font-medium tracking-tight sm:text-4xl">
              Designed for climate, movement, and longevity.
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Instead of chasing rapid micro-trends, Pikly builds modular
              wardrobes—flax linen overshirts, 260 GSM combed cotton tees, and
              tailored wide trousers that pair seamlessly together.
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Every batch is small-run inspected in Dhaka with transparent BDT
              pricing and honest sizing so your favorite pieces stay in rotation
              year after year.
            </p>
            <div className="pt-2">
              <Button asChild className="h-10 px-6 text-xs">
                <Link href="/shop">Explore the collection</Link>
              </Button>
            </div>
          </div>
        </div>

        {/* 4 Stats */}
        <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl bg-white p-6 ring-1 ring-border/70"
            >
              <div className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
                {stat.value}
              </div>
              <div className="mt-1.5 text-xs text-muted-foreground">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
