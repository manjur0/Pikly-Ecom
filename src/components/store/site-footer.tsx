"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { subscribeNewsletterAction } from "@/app/actions/storefront";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function SiteFooter({
  contact,
}: {
  contact: {
    email: string;
    phone: string;
    address: string;
  };
}) {
  const [email, setEmail] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSubscribe(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    startTransition(async () => {
      const result = await subscribeNewsletterAction({ email });
      if (result.error) {
        toast.error(result.error);
      } else if (result.message) {
        toast.success(result.message);
        setEmail("");
      }
    });
  }

  return (
    <footer className="bg-black text-white">
      <div className="pikly-container pt-14 pb-8">
        {/* Newsletter Row */}
        <div className="flex flex-col justify-between gap-6 border-b border-white/15 pb-12 md:flex-row md:items-center">
          <h2 className="font-heading text-2xl font-medium tracking-tight sm:text-3xl">
            Subscribe to
            <br />
            our newsletter
          </h2>

          <form
            onSubmit={handleSubscribe}
            className="flex w-full max-w-md items-center gap-2 rounded-full border border-white/20 bg-white/5 p-1.5"
          >
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email address"
              aria-label="Newsletter email address"
              className="h-9 border-0 bg-transparent px-4 text-sm text-white placeholder:text-white/50 focus-visible:ring-0"
            />
            <Button
              type="submit"
              disabled={isPending}
              className="h-9 shrink-0 rounded-full bg-white px-5 text-xs font-medium text-black hover:bg-white/90"
            >
              {isPending ? "Saving..." : "Subscribe"}
            </Button>
          </form>
        </div>

        {/* 4 Columns */}
        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <p className="font-heading text-lg font-bold tracking-tight">PIKLY</p>
            <p className="max-w-xs text-xs leading-relaxed text-white/65">
              Modern everyday fashion crafted for Bangladesh. Thoughtful
              silhouettes, breathable natural textiles, and honest BDT pricing.
            </p>
            <Button
              asChild
              className="h-9 rounded-full bg-white px-5 text-xs font-medium text-black hover:bg-white/90"
            >
              <Link href="/contact">Contact us</Link>
            </Button>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/90">
              Quick links
            </h3>
            <ul className="space-y-2 text-xs text-white/65">
              <li>
                <Link href="/" className="hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white">
                  About
                </Link>
              </li>
              <li>
                <Link href="/shop" className="hover:text-white">
                  Shop
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-white">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/track-order" className="hover:text-white">
                  Track Order
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-white">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/size-guide" className="hover:text-white">
                  Size Guide
                </Link>
              </li>
              <li>
                <Link href="/shipping" className="hover:text-white">
                  Shipping
                </Link>
              </li>
              <li>
                <Link href="/returns" className="hover:text-white">
                  Returns
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/90">
              Follow us
            </h3>
            <ul className="space-y-2 text-xs text-white/65">
              <li>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white"
                >
                  Instagram
                </a>
              </li>
              <li>
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white"
                >
                  Facebook
                </a>
              </li>
              <li>
                <a
                  href="https://tiktok.com"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white"
                >
                  TikTok
                </a>
              </li>
              <li>
                <a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white"
                >
                  YouTube
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/90">
              Get in touch
            </h3>
            <ul className="space-y-2 text-xs text-white/65">
              <li>{contact.email}</li>
              <li>{contact.phone}</li>
              <li>{contact.address}</li>
            </ul>
          </div>
        </div>

        {/* Full-Width Wordmark */}
        <div className="overflow-hidden border-t border-white/10 pt-6 text-center">
          <div
            aria-hidden
            className="select-none font-heading text-[20vw] leading-[0.82] font-bold tracking-tighter text-white sm:text-[156px] lg:text-[210px]"
          >
            PIKLY
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-2 text-[11px] text-white/45 sm:flex-row">
          <span>© 2026 Pikly Bangladesh. All rights reserved.</span>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-white">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms
            </Link>
            <span>All prices in BDT (৳)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
