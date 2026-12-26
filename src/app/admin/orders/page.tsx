import type { Metadata } from "next";
import { Suspense } from "react";
import { OrdersDispatchTable } from "@/components/admin/orders-dispatch-table";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdminOrdersData } from "@/lib/data/admin";

export const metadata: Metadata = {
  title: "Admin Orders & Dispatch",
};

async function AdminOrdersContent({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string; search?: string }>;
}) {
  const params = await searchParams;
  const data = await getAdminOrdersData({
    page: Number(params.page) || 1,
    status: params.status,
    search: params.search,
  });

  return (
    <OrdersDispatchTable
      orders={data.rows}
      totalCount={data.totalCount}
      page={data.page}
      pageSize={data.pageSize}
      variants={data.variants}
    />
  );
}

export default function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string; search?: string }>;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-medium tracking-tight">
          Orders &amp; Courier Dispatch
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage COD orders, bulk status, packing slips, Steadfast/Pathao/Manual
          booking, and refunds.
        </p>
      </div>

      <Suspense fallback={<Skeleton className="h-96 w-full rounded-2xl" />}>
        <AdminOrdersContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
