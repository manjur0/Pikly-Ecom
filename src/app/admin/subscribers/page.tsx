import type { Metadata } from "next";
import { Suspense } from "react";
import { SubscribersTable } from "@/components/admin/marketing-managers";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdminSubscribersData } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Admin Subscribers" };

async function SubscribersContent() {
  const subscribers = await getAdminSubscribersData();
  return <SubscribersTable subscribers={subscribers} />;
}

export default function AdminSubscribersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-medium tracking-tight">Newsletter Subscribers</h1>
        <p className="mt-1 text-sm text-muted-foreground">View newsletter opt-ins and export CSV lists.</p>
      </div>
      <Suspense fallback={<Skeleton className="h-72 w-full rounded-2xl" />}>
        <SubscribersContent />
      </Suspense>
    </div>
  );
}
