import type { Metadata } from "next";
import Link from "next/link";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Frequently asked questions about Pikly orders, sizing, and delivery in Bangladesh.",
};

const FAQS = [
  {
    q: "How long does delivery take inside and outside Dhaka?",
    a: "Inside Dhaka orders arrive within 24–48 hours (৳80 delivery). Outside Dhaka deliveries arrive within 2–4 business days (৳150 delivery).",
  },
  {
    q: "What payment methods are available?",
    a: "Cash on Delivery (COD) is available nationwide across Bangladesh. SSLCommerz and bKash online payments are being activated soon.",
  },
  {
    q: "How do size exchanges and returns work?",
    a: "You can request a free size exchange within 7 days or a return within 30 days of delivery as long as garments are unworn with original tags attached.",
  },
  {
    q: "Can I order without creating an account?",
    a: "Yes. Guest checkout is supported—just enter your delivery address and phone number, then track your parcel anytime at /track-order.",
  },
  {
    q: "Are all prices inclusive of VAT?",
    a: "Yes, every price shown in BDT (৳) is final, with only the applicable delivery zone fee added at checkout.",
  },
];

export default function FaqPage() {
  return (
    <main className="pikly-container py-12 md:py-16">
      <div className="mx-auto max-w-3xl space-y-8">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs font-medium">
            <span className="size-1.5 rounded-full bg-black" aria-hidden />
            Help Center
          </span>
          <h1 className="mt-4 font-heading text-4xl font-medium tracking-tight">
            Frequently Asked Questions
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Answers on sizing, Cash on Delivery, shipping times, and returns.
          </p>
        </div>

        <Accordion type="single" collapsible defaultValue="item-0" className="rounded-2xl bg-white px-6 ring-1 ring-border">
          {FAQS.map((item, idx) => (
            <AccordionItem key={item.q} value={`item-${idx}`}>
              <AccordionTrigger className="text-left font-heading text-base font-medium">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        <div className="rounded-2xl bg-card p-6 sm:flex sm:items-center sm:justify-between">
          <div>
            <h2 className="font-heading text-lg font-medium">Still have questions?</h2>
            <p className="text-xs text-muted-foreground">
              Our Dhaka studio team responds within one business day.
            </p>
          </div>
          <Button asChild className="mt-4 h-10 px-6 sm:mt-0">
            <Link href="/contact">Contact us</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
