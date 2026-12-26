import type { Metadata } from "next";
import { Suspense } from "react";
import { ReturnsModerationTable } from "@/components/admin/care-managers";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdminReturnsData } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Admin Returns" };

async function ReturnsContent() {
  const returns = await getAdminReturnsData();
  return <ReturnsModerationTable returns={returns} />;
}

export default function AdminReturnsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-medium tracking-tight">Returns</h1>
        <p className="mt-1 text-sm text-muted-foreground">Approve or reject 30-day return requests and restock returned units.</p>
      </div>
      <Suspense fallback={<Skeleton className="h-72 w-full rounded-2xl" />}>
        <ReturnsContent />
      </Suspense>
    </div>
  );
}
