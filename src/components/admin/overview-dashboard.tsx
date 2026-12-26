"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { formatBDT, formatDate } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import { getSupabasePublicEnvOrNull } from "@/lib/supabase/env";

export interface OverviewData {
  todaySales: number;
  monthSales: number;
  totalOrders: number;
  aov: number;
  newCustomers: number;
  chartData: { date: string; revenue: number; orders: number }[];
  lowStockVariants: {
    id: string;
    sku: string;
    size: string;
    color: string;
    stock: number;
    productName: string;
  }[];
  recentOrders: {
    id: string;
    orderNo: string;
    customerName: string;
    total: number;
    status: string;
    createdAt: string;
  }[];
}

export function OverviewDashboard({ data }: { data: OverviewData }) {
  const router = useRouter();

  // Supabase Realtime subscription for incoming new orders
  useEffect(() => {
    if (!getSupabasePublicEnvOrNull()) return;
    const supabase = createClient();
    const channel = supabase
      .channel("admin-new-orders")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "orders" },
        (payload) => {
          const orderNo = (payload.new as { order_no?: string })?.order_no;
          toast.info(`New order received${orderNo ? `: ${orderNo}` : ""}`);
          router.refresh();
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [router]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-medium tracking-tight">
            Store Overview
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Live BDT revenue, incoming orders, and inventory health.
          </p>
        </div>
        <Button asChild size="sm">
          <Link href="/admin/orders">Manage Orders</Link>
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-white shadow-none ring-1 ring-border">
          <CardHeader className="pb-2">
            <CardDescription>Today&apos;s sales</CardDescription>
          </CardHeader>
          <CardContent className="font-heading text-2xl font-semibold">
            {formatBDT(data.todaySales)}
          </CardContent>
        </Card>

        <Card className="bg-white shadow-none ring-1 ring-border">
          <CardHeader className="pb-2">
            <CardDescription>This month</CardDescription>
          </CardHeader>
          <CardContent className="font-heading text-2xl font-semibold">
            {formatBDT(data.monthSales)}
          </CardContent>
        </Card>

        <Card className="bg-white shadow-none ring-1 ring-border">
          <CardHeader className="pb-2">
            <CardDescription>Average order value</CardDescription>
          </CardHeader>
          <CardContent className="font-heading text-2xl font-semibold">
            {formatBDT(data.aov)}
          </CardContent>
        </Card>

        <Card className="bg-white shadow-none ring-1 ring-border">
          <CardHeader className="pb-2">
            <CardDescription>New customers (month)</CardDescription>
          </CardHeader>
          <CardContent className="font-heading text-2xl font-semibold">
            {data.newCustomers}
          </CardContent>
        </Card>
      </div>

      {/* Sales Chart */}
      <Card className="bg-white shadow-none ring-1 ring-border">
        <CardHeader>
          <CardTitle className="font-heading text-xl">
            14-Day Sales (BDT)
          </CardTitle>
          <CardDescription>
            Daily gross sales excluding cancelled orders
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data.chartData.length === 0 ? (
            <div className="py-12 text-center text-xs text-muted-foreground">
              Connect Supabase and place orders to visualize 14-day sales.
            </div>
          ) : (
            <ChartContainer
              config={{
                revenue: { label: "Revenue (BDT)", color: "#000000" },
              }}
              className="h-[260px] w-full"
            >
              <BarChart data={data.chartData}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="date" tickLine={false} axisLine={false} fontSize={11} />
                <YAxis tickLine={false} axisLine={false} fontSize={11} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="revenue" fill="var(--color-revenue)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Orders */}
        <Card className="bg-white shadow-none ring-1 ring-border">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="font-heading text-xl">
                Recent Orders
              </CardTitle>
              <CardDescription>Realtime updates enabled</CardDescription>
            </div>
            <Link
              href="/admin/orders"
              className="text-xs font-medium underline underline-offset-4"
            >
              All orders
            </Link>
          </CardHeader>
          <CardContent>
            {data.recentOrders.length === 0 ? (
              <p className="text-xs text-muted-foreground">No orders yet.</p>
            ) : (
              <div className="divide-y divide-border/70">
                {data.recentOrders.map((o) => (
                  <div
                    key={o.id}
                    className="flex items-center justify-between py-2.5 text-xs"
                  >
                    <div>
                      <div className="font-medium">{o.orderNo}</div>
                      <div className="text-muted-foreground">
                        {o.customerName} · {formatDate(o.createdAt)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Badge variant="secondary" className="capitalize">
                        {o.status}
                      </Badge>
                      <span className="font-semibold">{formatBDT(o.total)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Low Stock Alert */}
        <Card className="bg-white shadow-none ring-1 ring-border">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="font-heading text-xl">
                Low Stock Alerts
              </CardTitle>
              <CardDescription>Variants with 5 or fewer units</CardDescription>
            </div>
            <Link
              href="/admin/inventory"
              className="text-xs font-medium underline underline-offset-4"
            >
              Inventory
            </Link>
          </CardHeader>
          <CardContent>
            {data.lowStockVariants.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No low stock variants right now.
              </p>
            ) : (
              <div className="divide-y divide-border/70">
                {data.lowStockVariants.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center justify-between py-2.5 text-xs"
                  >
                    <div>
                      <div className="font-medium">{v.productName}</div>
                      <div className="text-muted-foreground">
                        {v.sku} · {v.color} / {v.size}
                      </div>
                    </div>
                    <Badge
                      variant={v.stock === 0 ? "destructive" : "secondary"}
                    >
                      {v.stock} left
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
