import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Heart, MapPin, Package, Truck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getAccountDashboardData } from "@/lib/data/account";
import { formatBDT, formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "My Account",
};

async function DashboardContent() {
  const data = await getAccountDashboardData();

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-medium tracking-tight">
            Welcome back, {data.profile.full_name || data.user.email}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your orders, wishlist, saved addresses, and returns.
          </p>
        </div>
        {(data.profile.role === "staff" || data.profile.role === "admin") && (
          <Button asChild variant="outline" size="sm">
            <Link href="/admin">Open Admin Portal</Link>
          </Button>
        )}
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="bg-white shadow-none ring-1 ring-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription>Total orders</CardDescription>
            <Package className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-heading text-3xl font-semibold">
              {data.totalOrdersCount}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white shadow-none ring-1 ring-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription>Active orders</CardDescription>
            <Truck className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-heading text-3xl font-semibold">
              {data.activeOrdersCount}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white shadow-none ring-1 ring-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription>Saved wishlist</CardDescription>
            <Heart className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-heading text-3xl font-semibold">
              {data.wishlistCount}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Recent Orders */}
        <Card className="bg-white shadow-none ring-1 ring-border lg:col-span-8">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="font-heading text-xl">
                Recent orders
              </CardTitle>
              <CardDescription>
                Your latest orders placed with Pikly.
              </CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm" className="text-xs">
              <Link href="/account/orders">
                View all
                <ArrowRight className="ml-1 size-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {data.recentOrders.length === 0 ? (
              <div className="rounded-xl bg-card/70 p-6 text-center text-sm text-muted-foreground">
                No orders yet.{" "}
                <Link href="/shop" className="font-medium text-foreground underline">
                  Start shopping
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-border/70">
                {data.recentOrders.map((order) => (
                  <Link
                    key={order.id}
                    href={`/account/orders/${order.id}`}
                    className="flex items-center justify-between gap-4 py-3.5 transition-colors hover:bg-card/40"
                  >
                    <div>
                      <div className="text-sm font-medium">{order.order_no}</div>
                      <div className="text-xs text-muted-foreground">
                        {formatDate(order.created_at)}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="secondary" className="capitalize">
                        {order.status}
                      </Badge>
                      <span className="font-heading text-sm font-semibold">
                        {formatBDT(order.total)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Default Address */}
        <Card className="bg-white shadow-none ring-1 ring-border lg:col-span-4">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="font-heading text-xl">
                Default address
              </CardTitle>
              <CardDescription>Primary shipping destination</CardDescription>
            </div>
            <MapPin className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {data.defaultAddress ? (
              <div className="space-y-1.5 text-sm">
                <div className="font-medium">{data.defaultAddress.name}</div>
                <div className="text-xs text-muted-foreground">
                  {data.defaultAddress.phone}
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {data.defaultAddress.line}, {data.defaultAddress.thana},{" "}
                  {data.defaultAddress.district}
                </p>
                <div className="pt-3">
                  <Button asChild variant="outline" size="sm" className="w-full text-xs">
                    <Link href="/account/addresses">Manage addresses</Link>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-sm text-muted-foreground">
                <p className="text-xs">No saved delivery address yet.</p>
                <Button asChild variant="outline" size="sm" className="w-full text-xs">
                  <Link href="/account/addresses">Add address</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function AccountDashboardPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-2xl" />}>
      <DashboardContent />
    </Suspense>
  );
}
