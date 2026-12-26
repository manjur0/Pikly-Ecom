import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutForm } from "@/components/store/checkout-form";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth/session";
import { getActiveShippingZones } from "@/lib/data/commerce";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your Pikly order via Cash on Delivery in BDT.",
};

async function CheckoutShell() {
  const [zones, session] = await Promise.all([
    getActiveShippingZones(),
    getCurrentUser().catch(() => null),
  ]);

  const defaultUser = session
    ? {
        fullName: session.profile.full_name ?? "",
        email: session.user.email ?? "",
        phone: session.profile.phone ?? "",
      }
    : null;

  return <CheckoutForm shippingZones={zones} defaultUser={defaultUser} />;
}

export default function CheckoutPage() {
  return (
    <main className="pikly-container py-12 md:py-16">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs font-medium">
          <span className="size-1.5 rounded-full bg-black" aria-hidden />
          Checkout · Cash on Delivery
        </span>
        <h1 className="font-heading text-3xl font-medium tracking-tight sm:text-4xl">
          Complete your order
        </h1>
      </div>

      <Suspense
        fallback={
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <Skeleton className="h-[540px] rounded-2xl lg:col-span-7" />
            <Skeleton className="h-[420px] rounded-2xl lg:col-span-5" />
          </div>
        }
      >
        <CheckoutShell />
      </Suspense>
    </main>
  );
}
