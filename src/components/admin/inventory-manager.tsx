"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { adjustInventoryAction } from "@/app/actions/admin-catalog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/format";

export function InventoryManager({
  variants,
  movements,
}: {
  variants: {
    id: string;
    productName: string;
    sku: string;
    size: string;
    color: string;
    stock: number;
  }[];
  movements: {
    id: string;
    sku: string;
    productName: string;
    change: number;
    reason: string;
    created_at: string;
  }[];
}) {
  const [lowOnly, setLowOnly] = useState(false);
  const [activeVariant, setActiveVariant] = useState<(typeof variants)[number] | null>(null);
  const [changeVal, setChangeVal] = useState("5");
  const [reason, setReason] = useState("Restock batch");
  const [isPending, startTransition] = useTransition();

  const displayed = lowOnly ? variants.filter((v) => v.stock <= 5) : variants;

  function handleAdjust(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!activeVariant) return;
    startTransition(async () => {
      const res = await adjustInventoryAction({
        variantId: activeVariant.id,
        change: Number(changeVal),
        reason,
      });
      if (res.error) toast.error(res.error);
      else {
        toast.success(res.message ?? "Stock updated");
        setActiveVariant(null);
      }
    });
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <Button
          type="button"
          variant={lowOnly ? "default" : "outline"}
          size="sm"
          onClick={() => setLowOnly((p) => !p)}
        >
          {lowOnly ? "Showing low stock (≤ 5)" : "Filter low stock (≤ 5)"}
        </Button>
      </div>

      <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead>Variant</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {displayed.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-xs text-muted-foreground">
                  No variants found.
                </TableCell>
              </TableRow>
            ) : (
              displayed.map((v) => (
                <TableRow key={v.id}>
                  <TableCell className="font-medium">{v.productName}</TableCell>
                  <TableCell className="font-mono text-xs">{v.sku}</TableCell>
                  <TableCell className="text-xs">
                    {v.color} / {v.size}
                  </TableCell>
                  <TableCell>
                    <Badge variant={v.stock <= 5 ? "destructive" : "secondary"}>
                      {v.stock}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      onClick={() => setActiveVariant(v)}
                    >
                      Adjust
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="space-y-3">
        <h2 className="font-heading text-xl font-medium">Movement History</h2>
        <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Change</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {movements.map((m) => (
                <TableRow key={m.id}>
                  <TableCell className="text-xs font-medium">{m.productName}</TableCell>
                  <TableCell className="font-mono text-xs">{m.sku}</TableCell>
                  <TableCell className="text-xs font-semibold">
                    {m.change > 0 ? `+${m.change}` : m.change}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{m.reason}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {formatDate(m.created_at)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog
        open={Boolean(activeVariant)}
        onOpenChange={(o) => !o && setActiveVariant(null)}
      >
        <DialogContent className="bg-background">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">
              Adjust Stock — {activeVariant?.sku}
            </DialogTitle>
            <DialogDescription>
              Current stock: {activeVariant?.stock}. Enter positive or negative delta.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAdjust} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Quantity change (e.g. +10 or -2)</Label>
              <Input
                type="number"
                value={changeVal}
                onChange={(e) => setChangeVal(e.target.value)}
                className="bg-white"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Reason</Label>
              <Input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="bg-white"
                required
              />
            </div>
            <Button type="submit" disabled={isPending} className="w-full">
              Save adjustment
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
