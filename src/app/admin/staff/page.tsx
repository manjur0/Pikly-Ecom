import type { Metadata } from "next";
import { Suspense } from "react";
import { StaffManager } from "@/components/admin/staff-manager";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdminStaffData } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Admin Staff & Audit" };

async function StaffContent() {
  const data = await getAdminStaffData();
  return <StaffManager profiles={data.profiles} auditLogs={data.auditLogs} />;
}

export default function AdminStaffPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-medium tracking-tight">Staff &amp; Audit Logs</h1>
        <p className="mt-1 text-sm text-muted-foreground">Manage staff/admin role permissions and review admin audit logs.</p>
      </div>
      <Suspense fallback={<Skeleton className="h-80 w-full rounded-2xl" />}>
        <StaffContent />
      </Suspense>
    </div>
  );
}
