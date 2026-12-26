"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatBDT } from "@/lib/format";

export function ReportsDashboard({
  totalRevenue,
  totalDiscount,
  orderCount,
  bestSellers,
  categoryRevenue,
}: {
  totalRevenue: number;
  totalDiscount: number;
  orderCount: number;
  bestSellers: { name: string; qty: number; revenue: number }[];
  categoryRevenue: { category: string; revenue: number }[];
}) {
  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="bg-white shadow-none ring-1 ring-border">
          <CardHeader className="pb-2">
            <CardDescription>30-Day Gross Revenue</CardDescription>
          </CardHeader>
          <CardContent className="font-heading text-2xl font-semibold">
            {formatBDT(totalRevenue)}
          </CardContent>
        </Card>
        <Card className="bg-white shadow-none ring-1 ring-border">
          <CardHeader className="pb-2">
            <CardDescription>Orders (non-cancelled)</CardDescription>
          </CardHeader>
          <CardContent className="font-heading text-2xl font-semibold">
            {orderCount}
          </CardContent>
        </Card>
        <Card className="bg-white shadow-none ring-1 ring-border">
          <CardHeader className="pb-2">
            <CardDescription>Coupon Discounts</CardDescription>
          </CardHeader>
          <CardContent className="font-heading text-2xl font-semibold">
            {formatBDT(totalDiscount)}
          </CardContent>
        </Card>
      </div>

      <Card className="bg-white shadow-none ring-1 ring-border">
        <CardHeader>
          <CardTitle className="font-heading text-xl">
            Revenue by Category (BDT)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {categoryRevenue.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted-foreground">
              No category revenue data yet.
            </p>
          ) : (
            <ChartContainer
              config={{
                revenue: { label: "Revenue (BDT)", color: "#000000" },
              }}
              className="h-[240px] w-full"
            >
              <BarChart data={categoryRevenue}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="category" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="revenue" fill="var(--color-revenue)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      <Card className="bg-white shadow-none ring-1 ring-border">
        <CardHeader>
          <CardTitle className="font-heading text-xl">Best Sellers</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Units Sold</TableHead>
                <TableHead className="text-right">Revenue (BDT)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bestSellers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="py-8 text-center text-xs text-muted-foreground">
                    No sales recorded yet.
                  </TableCell>
                </TableRow>
              ) : (
                bestSellers.map((item) => (
                  <TableRow key={item.name}>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell className="text-xs">{item.qty}</TableCell>
                    <TableCell className="text-right font-semibold">
                      {formatBDT(item.revenue)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
