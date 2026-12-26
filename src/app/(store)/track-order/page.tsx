import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackOrderClient } from "@/components/store/track-order-client";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Track Order",
  description: "Track your Pikly order and courier status using order number and phone.",
};

export default function TrackOrderPage() {
  return (
    <main className="pikly-container py-12 md:py-16">
      <div className="mx-auto max-w-2xl space-y-2 text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs font-medium">
          <span className="size-1.5 rounded-full bg-black" aria-hidden />
          Order Tracking
        </span>
        <h1 className="font-heading text-3xl font-medium tracking-tight sm:text-4xl">
          Track your parcel
        </h1>
        <p className="text-sm text-muted-foreground">
          Enter your order number and checkout phone number to view live status
          and courier tracking.
        </p>
      </div>

      <div className="mt-8">
        <Suspense
          fallback={<Skeleton className="mx-auto h-48 max-w-2xl rounded-2xl" />}
        >
          <TrackOrderClient />
        </Suspense>
      </div>
    </main>
  );
}
