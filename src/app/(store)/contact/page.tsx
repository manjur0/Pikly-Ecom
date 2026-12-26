import type { Metadata } from "next";
import Image from "next/image";
import { Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/store/contact-form";
import { getSiteContent } from "@/lib/data/storefront";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Pikly customer care in Dhaka for sizing, orders, and support.",
};

export default async function ContactPage() {
  const siteContent = await getSiteContent();

  const cards = [
    {
      icon: Mail,
      label: "Email",
      value: siteContent.contact.email,
      hint: "We respond within 24 hours",
    },
    {
      icon: Phone,
      label: "Phone",
      value: siteContent.contact.phone,
      hint: "Sat–Thu, 10:00 AM – 8:00 PM",
    },
    {
      icon: MapPin,
      label: "Location",
      value: siteContent.contact.address,
      hint: "Dhaka Studio & Showroom",
    },
  ];

  return (
    <main>
      {/* Hero */}
      <section className="relative flex min-h-[420px] items-end overflow-hidden bg-black pt-24 pb-14 text-white">
        <Image
          src="/images/editorial/collection-mens.jpg"
          alt="Contact Pikly Studio"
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
            Contact · Here to help you
          </span>
          <h1 className="mt-4 font-heading text-4xl font-medium tracking-tight sm:text-6xl">
            Let&apos;s start a conversation.
          </h1>
          <p className="mt-3 text-sm text-white/80">
            Reach our Dhaka support studio for fit guidance, exchanges, or
            delivery questions.
          </p>
        </div>
      </section>

      <section className="pikly-container py-16">
        {/* 3 Contact Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          {cards.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rounded-2xl bg-white p-6 ring-1 ring-border/70"
              >
                <div className="flex size-10 items-center justify-center rounded-full bg-card">
                  <Icon className="size-4 text-foreground" />
                </div>
                <p className="mt-4 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {item.label}
                </p>
                <p className="mt-1 font-heading text-base font-medium text-foreground">
                  {item.value}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{item.hint}</p>
              </div>
            );
          })}
        </div>

        {/* Photo + Form Split */}
        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          <div className="relative min-h-[380px] overflow-hidden rounded-2xl bg-card lg:col-span-5">
            <Image
              src="/images/editorial/brand-story.jpg"
              alt="Pikly Bangladesh studio team"
              fill
              sizes="(max-width: 1024px) 100vw, 480px"
              className="object-cover"
            />
          </div>
          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </section>
    </main>
  );
}
