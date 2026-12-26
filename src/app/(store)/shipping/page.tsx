import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shipping Policy",
  description: "Nationwide Bangladesh delivery zones, fees in BDT, and estimated arrival times.",
};

export default function ShippingPolicyPage() {
  return (
    <main className="pikly-container py-12 md:py-16">
      <div className="mx-auto max-w-3xl space-y-6">
        <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs font-medium">
          <span className="size-1.5 rounded-full bg-black" aria-hidden />
          Shipping &amp; Delivery
        </span>
        <h1 className="font-heading text-4xl font-medium tracking-tight">
          Delivery across Bangladesh
        </h1>
        <div className="space-y-4 rounded-2xl bg-white p-6 text-sm leading-relaxed text-muted-foreground ring-1 ring-border">
          <p>
            <strong className="text-foreground">Inside Dhaka (৳80):</strong>{" "}
            Orders placed before 2:00 PM dispatch the same day and typically
            arrive within 24–48 hours.
          </p>
          <p>
            <strong className="text-foreground">Outside Dhaka (৳150):</strong>{" "}
            Delivered across all 64 districts within 2–4 business days via our
            trusted courier partners (Steadfast &amp; Pathao).
          </p>
          <p>
            Every parcel includes an order tracking code sent via email and
            available anytime on our order tracker.
          </p>
        </div>
      </div>
    </main>
  );
}
