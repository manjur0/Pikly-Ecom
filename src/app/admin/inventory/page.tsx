import type { Metadata } from "next";
import { Suspense } from "react";
import { InventoryManager } from "@/components/admin/inventory-manager";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdminInventoryData } from "@/lib/data/admin";

export const metadata: Metadata = {
  title: "Admin Inventory",
};

async function InventoryContent() {
  const data = await getAdminInventoryData();
  return <InventoryManager variants={data.variants} movements={data.movements} />;
}

export default function AdminInventoryPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-medium tracking-tight">
          Inventory
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Monitor variant stock levels, low-stock alerts, and adjustment logs.
        </p>
      </div>
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-2xl" />}>
        <InventoryContent />
      </Suspense>
    </div>
  );
}
