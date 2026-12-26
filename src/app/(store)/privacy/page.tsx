import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Pikly collects, protects, and uses customer information.",
};

export default function PrivacyPolicyPage() {
  return (
    <main className="pikly-container py-12 md:py-16">
      <div className="mx-auto max-w-3xl space-y-6">
        <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs font-medium">
          <span className="size-1.5 rounded-full bg-black" aria-hidden />
          Legal
        </span>
        <h1 className="font-heading text-4xl font-medium tracking-tight">
          Privacy Policy
        </h1>
        <div className="space-y-4 rounded-2xl bg-white p-6 text-sm leading-relaxed text-muted-foreground ring-1 ring-border">
          <p>
            Pikly collects only the contact, shipping address, and order details
            necessary to fulfill your deliveries and provide customer support.
          </p>
          <p>
            All database tables enforce Row Level Security (RLS), and your
            saved addresses, orders, and private return uploads remain accessible
            only to you and authorized store staff.
          </p>
          <p>
            You may request account deletion anytime from your Account Security
            page.
          </p>
        </div>
      </div>
    </main>
  );
}
