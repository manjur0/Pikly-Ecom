import type { Metadata } from "next";
import { Suspense } from "react";
import { CategoriesManager } from "@/components/admin/categories-manager";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdminCategoriesData } from "@/lib/data/admin";

export const metadata: Metadata = {
  title: "Admin Categories",
};

async function CategoriesContent() {
  const categories = await getAdminCategoriesData();
  return <CategoriesManager categories={categories} />;
}

export default function AdminCategoriesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-medium tracking-tight">
          Categories
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Organize Men&apos;s, Women&apos;s, Children&apos;s, and seasonal collections.
        </p>
      </div>
      <Suspense fallback={<Skeleton className="h-72 w-full rounded-2xl" />}>
        <CategoriesContent />
      </Suspense>
    </div>
  );
}
