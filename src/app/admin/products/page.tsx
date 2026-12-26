import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductsManager } from "@/components/admin/products-manager";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdminProductsData } from "@/lib/data/admin";

export const metadata: Metadata = {
  title: "Admin Products",
};

async function ProductsContent() {
  const data = await getAdminProductsData();
  return <ProductsManager products={data.products} categories={data.categories} />;
}

export default function AdminProductsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-medium tracking-tight">
          Products
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage catalog items, variants, images, BDT pricing, and CSV import/export.
        </p>
      </div>
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-2xl" />}>
        <ProductsContent />
      </Suspense>
    </div>
  );
}
