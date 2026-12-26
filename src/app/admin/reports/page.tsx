import type { Metadata } from "next";
import { Suspense } from "react";
import { ReportsDashboard } from "@/components/admin/reports-dashboard";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdminReportsData } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Admin Reports" };

async function ReportsContent() {
  const data = await getAdminReportsData(30);
  return <ReportsDashboard {...data} />;
}

export default function AdminReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-medium tracking-tight">Reports &amp; Analytics</h1>
        <p className="mt-1 text-sm text-muted-foreground">30-day BDT revenue, category breakdown, and best-selling items.</p>
      </div>
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-2xl" />}>
        <ReportsContent />
      </Suspense>
    </div>
  );
}
