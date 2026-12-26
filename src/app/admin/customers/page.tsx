import type { Metadata } from "next";
import { Suspense } from "react";
import { CustomersTable } from "@/components/admin/care-managers";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdminCustomersData } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Admin Customers" };

async function CustomersContent() {
  const customers = await getAdminCustomersData();
  return <CustomersTable customers={customers} />;
}

export default function AdminCustomersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-medium tracking-tight">Customers</h1>
        <p className="mt-1 text-sm text-muted-foreground">View customer BDT spend, order history, and block access.</p>
      </div>
      <Suspense fallback={<Skeleton className="h-72 w-full rounded-2xl" />}>
        <CustomersContent />
      </Suspense>
    </div>
  );
}
