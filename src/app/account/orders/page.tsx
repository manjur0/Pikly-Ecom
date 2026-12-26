import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getCustomerOrders } from "@/lib/data/account";
import { formatBDT, formatDate } from "@/lib/format";
import { cn } from "cn";

export const metadata: Metadata = {
  title: "My Orders",
};

const STATUS_TABS = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "processing", label: "Processing" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
];

async function OrdersListContent({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const params = await searchParams;
  const activeStatus = params.status ?? "all";
  const orders = await getCustomerOrders(activeStatus);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-medium tracking-tight">
          Order History
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track shipments, download invoices, or cancel pending orders.
        </p>
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => {
          const active = activeStatus === tab.key;
          const href =
            tab.key === "all"
              ? "/account/orders"
              : `/account/orders?status=${tab.key}`;
          return (
            <Link
              key={tab.key}
              href={href}
              className={cn(
                "rounded-full px-4 py-1.5 text-xs font-medium transition-colors",
                active
                  ? "bg-black text-white"
                  : "bg-white text-foreground ring-1 ring-border hover:bg-card"
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl bg-card/70 p-12 text-center">
          <p className="font-heading text-xl font-medium">No orders found</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {activeStatus === "all"
              ? "You haven't placed any orders yet."
              : `No orders currently in "${activeStatus}" status.`}
          </p>
          <Button asChild className="mt-5 h-10 px-6 text-xs">
            <Link href="/shop">Shop collection</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/account/orders/${order.id}`}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-5 ring-1 ring-border transition-shadow hover:shadow-sm"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <span className="font-heading text-base font-semibold">
                    {order.order_no}
                  </span>
                  <Badge variant="secondary" className="capitalize">
                    {order.status}
                  </Badge>
                  <Badge variant="outline" className="capitalize text-[11px]">
                    {order.payment_status}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  Placed on {formatDate(order.created_at)}
                </p>
              </div>

              <div className="flex items-center gap-4">
                <span className="font-heading text-base font-semibold">
                  {formatBDT(order.total)}
                </span>
                <ArrowRight className="size-4 text-muted-foreground" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AccountOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  return (
    <Suspense fallback={<Skeleton className="h-72 w-full rounded-2xl" />}>
      <OrdersListContent searchParams={searchParams} />
    </Suspense>
  );
}
