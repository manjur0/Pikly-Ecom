import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Returns & Exchanges",
  description: "Pikly 7-day size exchange and 30-day return policy.",
};

export default function ReturnsPolicyPage() {
  return (
    <main className="pikly-container py-12 md:py-16">
      <div className="mx-auto max-w-3xl space-y-6">
        <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs font-medium">
          <span className="size-1.5 rounded-full bg-black" aria-hidden />
          Returns Policy
        </span>
        <h1 className="font-heading text-4xl font-medium tracking-tight">
          Easy 30-Day Returns &amp; 7-Day Exchanges
        </h1>
        <div className="space-y-4 rounded-2xl bg-white p-6 text-sm leading-relaxed text-muted-foreground ring-1 ring-border">
          <p>
            Items must be unworn, unwashed, and include original hangtags and
            packaging.
          </p>
          <p>
            Signed-in customers can initiate a return directly from their
            account within 30 days of delivery.
          </p>
        </div>
        <Button asChild className="h-10 px-6">
          <Link href="/account/returns">Go to Account Returns</Link>
        </Button>
      </div>
    </main>
  );
}
