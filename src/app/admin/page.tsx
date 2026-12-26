import type { Metadata } from "next";
import { Suspense } from "react";
import { OverviewDashboard } from "@/components/admin/overview-dashboard";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdminOverviewData } from "@/lib/data/admin";

export const metadata: Metadata = {
  title: "Admin Overview",
};

async function OverviewContent() {
  const data = await getAdminOverviewData();
  return <OverviewDashboard data={data} />;
}

export default function AdminPage() {
  return (
    <Suspense fallback={<Skeleton className="h-[540px] w-full rounded-2xl" />}>
      <OverviewContent />
    </Suspense>
  );
}
