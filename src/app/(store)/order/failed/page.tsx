import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Order Failed",
};

export default function OrderFailedPage() {
  return (
    <main className="pikly-container py-16">
      <div className="mx-auto max-w-lg rounded-2xl bg-white p-8 text-center ring-1 ring-border">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertCircle className="size-6" />
        </div>
        <h1 className="mt-4 font-heading text-2xl font-medium">
          We couldn&apos;t complete your order
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          An item in your bag may have just sold out or checkout details could
          not be verified. Your card was not charged.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild className="h-10 px-6">
            <Link href="/checkout">Try checkout again</Link>
          </Button>
          <Button asChild variant="outline" className="h-10 bg-white px-6">
            <Link href="/cart">Return to bag</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
