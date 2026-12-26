import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Pikly storefront terms of service, BDT pricing, and COD delivery conditions.",
};

export default function TermsPage() {
  return (
    <main className="pikly-container py-12 md:py-16">
      <div className="mx-auto max-w-3xl space-y-6">
        <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs font-medium">
          <span className="size-1.5 rounded-full bg-black" aria-hidden />
          Legal
        </span>
        <h1 className="font-heading text-4xl font-medium tracking-tight">
          Terms &amp; Conditions
        </h1>
        <div className="space-y-4 rounded-2xl bg-white p-6 text-sm leading-relaxed text-muted-foreground ring-1 ring-border">
          <p>
            All prices on Pikly are listed and processed in Bangladeshi Taka
            (BDT ৳). Final order totals, coupon discounts, and delivery fees are
            computed authoritatively on the server at checkout.
          </p>
          <p>
            Pending Cash on Delivery orders can be cancelled prior to shipment.
            Delivered items qualify for return within 30 days under our Return
            Policy.
          </p>
        </div>
      </div>
    </main>
  );
}
