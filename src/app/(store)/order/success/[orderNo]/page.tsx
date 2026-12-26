import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { hasValidOrderReceiptCookie } from "@/lib/auth/order-receipt";
import { getCurrentUser } from "@/lib/auth/session";
import { formatBDT } from "@/lib/format";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSupabasePublicEnvOrNull } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Order Confirmed",
};

async function OrderSuccessContent({
  params,
}: {
  params: Promise<{ orderNo: string }>;
}) {
  const { orderNo } = await params;

  if (!getSupabasePublicEnvOrNull() || !process.env.SUPABASE_SECRET_KEY?.trim()) {
    notFound();
  }

  const admin = createAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("*")
    .eq("order_no", orderNo)
    .maybeSingle();

  if (!order) {
    notFound();
  }

  // Authorize viewer: order owner, staff/admin, or guest holding signed receipt cookie
  const [session, hasReceipt] = await Promise.all([
    getCurrentUser().catch(() => null),
    hasValidOrderReceiptCookie(order.order_no),
  ]);

  const isOwner = Boolean(session && order.user_id === session.user.id);
  const isStaff = Boolean(
    session &&
      (session.profile.role === "staff" || session.profile.role === "admin")
  );

  if (!isOwner && !isStaff && !hasReceipt) {
    notFound();
  }

  const { data: items } = await admin
    .from("order_items")
    .select("*")
    .eq("order_id", order.id);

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

  return (
    <div className="mx-auto max-w-2xl rounded-2xl bg-white p-8 ring-1 ring-border">
      <div className="flex items-center gap-3">
        <div className="flex size-11 items-center justify-center rounded-full bg-black text-white">
          <CheckCircle2 className="size-5" />
        </div>
        <div>
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Order confirmed
          </span>
          <h1 className="font-heading text-2xl font-medium tracking-tight sm:text-3xl">
            Thank you, {contact.full_name ?? "Customer"}
          </h1>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-card px-4 py-3 text-sm">
        <div>
          <span className="text-xs text-muted-foreground">Order number</span>
          <p className="font-heading font-semibold">{order.order_no}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="capitalize">
            {order.status}
          </Badge>
          <Badge className="bg-black text-white">Cash on Delivery</Badge>
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {(items ?? []).map((item) => (
          <div key={item.id} className="flex justify-between text-sm">
            <div>
              <span className="font-medium">{item.name}</span>{" "}
              <span className="text-muted-foreground">
                ({item.color}, {item.size}) × {item.qty}
              </span>
            </div>
            <span className="font-medium">
              {formatBDT(Number(item.unit_price) * item.qty)}
            </span>
          </div>
        ))}
      </div>

      <Separator className="my-5" />

      <div className="space-y-1.5 text-sm">
        <div className="flex justify-between text-muted-foreground">
          <span>Subtotal</span>
          <span>{formatBDT(Number(order.subtotal))}</span>
        </div>
        {Number(order.discount) > 0 && (
          <div className="flex justify-between text-foreground">
            <span>Discount</span>
            <span>-{formatBDT(Number(order.discount))}</span>
          </div>
        )}
        <div className="flex justify-between text-muted-foreground">
          <span>Delivery</span>
          <span>{formatBDT(Number(order.shipping))}</span>
        </div>
        <div className="flex justify-between pt-2 font-heading text-lg font-semibold">
          <span>Total payable (COD)</span>
          <span>{formatBDT(Number(order.total))}</span>
        </div>
      </div>

      <div className="mt-6 rounded-xl bg-card/70 p-4 text-xs text-muted-foreground">
        <strong className="text-foreground">Delivery to:</strong>{" "}
        {address.line}, {address.thana}, {address.district} · {contact.phone}
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild className="h-10 px-6">
          <Link href={`/track-order?orderNo=${encodeURIComponent(order.order_no)}`}>
            Track Order
          </Link>
        </Button>
        <Button asChild variant="outline" className="h-10 bg-white px-6">
          <Link href="/shop">Continue Shopping</Link>
        </Button>
      </div>
    </div>
  );
}

export default function OrderSuccessPage({
  params,
}: {
  params: Promise<{ orderNo: string }>;
}) {
  return (
    <main className="pikly-container py-12 md:py-16">
      <Suspense fallback={<Skeleton className="mx-auto h-96 max-w-2xl rounded-2xl" />}>
        <OrderSuccessContent params={params} />
      </Suspense>
    </main>
  );
}
