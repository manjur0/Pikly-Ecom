import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, Download, Truck } from "lucide-react";
import { CancelOrderButton } from "@/components/account/cancel-order-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { getCustomerOrderDetail } from "@/lib/data/account";
import { formatBDT, formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Order Details",
};

async function OrderDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const detail = await getCustomerOrderDetail(id);

  if (!detail) {
    notFound();
  }

  const { order, items, events, shipment } = detail;
  const contact = (order.contact ?? {}) as {
    full_name?: string;
    email?: string;
    phone?: string;
  };
  const address = (order.address ?? {}) as {
    line?: string;
    thana?: string;
    district?: string;
  };
  const rawShipment = (shipment?.raw ?? {}) as { courier_name?: string };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/account/orders"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            Back to orders
          </Link>
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <h1 className="font-heading text-2xl font-medium tracking-tight sm:text-3xl">
              {order.order_no}
            </h1>
            <Badge variant="secondary" className="capitalize">
              {order.status}
            </Badge>
            <Badge variant="outline" className="capitalize">
              {order.payment_status}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            Placed on {formatDate(order.created_at)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline" size="sm" className="bg-white">
            <a href={`/api/account/orders/${order.id}/invoice`}>
              <Download className="mr-1.5 size-3.5" />
              Invoice PDF
            </a>
          </Button>
          {order.status === "pending" && (
            <CancelOrderButton orderId={order.id} orderNo={order.order_no} />
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Items & Totals */}
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl bg-white p-6 ring-1 ring-border">
            <h2 className="font-heading text-lg font-medium">Items</h2>
            <div className="mt-4 divide-y divide-border/70">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-4 py-3 text-sm"
                >
                  <div>
                    <div className="font-medium">{item.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {item.color} · Size {item.size} × {item.qty}
                    </div>
                  </div>
                  <div className="font-medium">
                    {formatBDT(item.unit_price * item.qty)}
                  </div>
                </div>
              ))}
            </div>

            <Separator className="my-4" />

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatBDT(order.subtotal)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between">
                  <span>Discount</span>
                  <span>-{formatBDT(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-muted-foreground">
                <span>Delivery</span>
                <span>{formatBDT(order.shipping)}</span>
              </div>
              <div className="flex justify-between pt-2 font-heading text-base font-semibold">
                <span>Total (BDT)</span>
                <span>{formatBDT(order.total)}</span>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="rounded-2xl bg-white p-6 ring-1 ring-border">
            <h2 className="font-heading text-lg font-medium">Status Timeline</h2>
            <ul className="mt-4 space-y-3 border-l border-border pl-4">
              {events.map((ev) => (
                <li key={ev.id} className="text-xs">
                  <div className="font-medium capitalize">{ev.status}</div>
                  {ev.note && (
                    <div className="text-muted-foreground">{ev.note}</div>
                  )}
                  <div className="text-[11px] text-muted-foreground/80">
                    {formatDate(ev.created_at)}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Shipping & Tracking */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl bg-white p-6 ring-1 ring-border">
            <h2 className="font-heading text-lg font-medium">
              Delivery Details
            </h2>
            <div className="mt-3 space-y-1 text-xs text-muted-foreground">
              <p className="text-sm font-medium text-foreground">
                {contact.full_name}
              </p>
              <p>{contact.phone}</p>
              <p>{contact.email}</p>
              <p className="pt-1">
                {address.line}, {address.thana}, {address.district}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 ring-1 ring-border">
            <div className="flex items-center gap-2">
              <Truck className="size-4 text-muted-foreground" />
              <h2 className="font-heading text-lg font-medium">
                Courier Tracking
              </h2>
            </div>
            {shipment ? (
              <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                <p>
                  Courier:{" "}
                  <span className="font-medium text-foreground">
                    {rawShipment.courier_name ?? shipment.provider}
                  </span>
                </p>
                {shipment.tracking_code && (
                  <p>
                    Tracking Code:{" "}
                    <span className="font-medium text-foreground">
                      {shipment.tracking_code}
                    </span>
                  </p>
                )}
                <p>
                  Status:{" "}
                  <span className="font-medium capitalize text-foreground">
                    {shipment.status}
                  </span>
                </p>
              </div>
            ) : (
              <p className="mt-3 text-xs text-muted-foreground">
                Tracking details will appear once your parcel is dispatched.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AccountOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-2xl" />}>
      <OrderDetailContent params={params} />
    </Suspense>
  );
}
