import type { Metadata } from "next";
import { Suspense } from "react";
import { CouponsManager } from "@/components/admin/marketing-managers";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdminCouponsData } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Admin Coupons" };

async function CouponsContent() {
  const coupons = await getAdminCouponsData();
  return <CouponsManager coupons={coupons} />;
}

export default function AdminCouponsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-medium tracking-tight">Coupons</h1>
        <p className="mt-1 text-sm text-muted-foreground">Manage percentage and fixed BDT discount codes.</p>
      </div>
      <Suspense fallback={<Skeleton className="h-72 w-full rounded-2xl" />}>
        <CouponsContent />
      </Suspense>
    </div>
  );
}
