"use client";

import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from "@tanstack/react-table";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import {
  FileText,
  Plus,
  RefreshCw,
  Search,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import {
  bookCourierShipmentAction,
  bulkUpdateOrdersStatusAction,
  createManualOrderAction,
  recordRefundNoteAction,
  syncCourierStatusAction,
} from "@/app/actions/admin-orders";
import { updateOrderStatusAction } from "@/app/actions/shipments";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { formatBDT, formatDate } from "@/lib/format";
import { BD_DISTRICTS } from "@/lib/validations/commerce";

export interface AdminOrderListItem {
  id: string;
  orderNo: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  district: string;
  addressLine: string;
  total: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
  provider: "steadfast" | "pathao" | "manual" | null;
  consignmentId: string | null;
  trackingCode: string | null;
  shipmentStatus: string | null;
  courierName: string | null;
}

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
] as const;

function CourierDispatchDialog({ order }: { order: AdminOrderListItem }) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [provider, setProvider] = useState<"manual" | "steadfast" | "pathao">(
    order.provider ?? "manual"
  );
  const [courierName, setCourierName] = useState(
    order.courierName ?? "Steadfast (Manual)"
  );
  const [trackingCode, setTrackingCode] = useState(order.trackingCode ?? "");
  const [deliveryFee, setDeliveryFee] = useState("80");
  const [note, setNote] = useState("");

  // Pathao cascading selectors
  const [cities, setCities] = useState<{ city_id: number; city_name: string }[]>([]);
  const [zones, setZones] = useState<{ zone_id: number; zone_name: string }[]>([]);
  const [areas, setAreas] = useState<{ area_id: number; area_name: string }[]>([]);
  const [cityId, setCityId] = useState<string>("");
  const [zoneId, setZoneId] = useState<string>("");
  const [areaId, setAreaId] = useState<string>("");

  useEffect(() => {
    if (!open || provider !== "pathao" || cities.length > 0) return;
    fetch("/api/admin/couriers/pathao/locations")
      .then((r) => r.json())
      .then((json: { cities?: { city_id: number; city_name: string }[]; error?: string }) => {
        if (json.error) toast.error(json.error);
        else setCities(json.cities ?? []);
      })
      .catch(() => null);
  }, [open, provider, cities.length]);

  useEffect(() => {
    if (!cityId) return;
    fetch(`/api/admin/couriers/pathao/locations?cityId=${cityId}`)
      .then((r) => r.json())
      .then((json: { zones?: { zone_id: number; zone_name: string }[] }) => {
        setZones(json.zones ?? []);
        setZoneId("");
        setAreas([]);
        setAreaId("");
      })
      .catch(() => null);
  }, [cityId]);

  useEffect(() => {
    if (!zoneId) return;
    fetch(`/api/admin/couriers/pathao/locations?zoneId=${zoneId}`)
      .then((r) => r.json())
      .then((json: { areas?: { area_id: number; area_name: string }[] }) => {
        setAreas(json.areas ?? []);
        setAreaId("");
      })
      .catch(() => null);
  }, [zoneId]);

  function handleBook(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    startTransition(async () => {
      const res = await bookCourierShipmentAction({
        orderId: order.id,
        provider,
        courierName,
        trackingCode,
        deliveryFee: Number(deliveryFee) || 0,
        recipientCityId: cityId ? Number(cityId) : undefined,
        recipientZoneId: zoneId ? Number(zoneId) : undefined,
        recipientAreaId: areaId ? Number(areaId) : undefined,
        note,
      });
      if (res.error) toast.error(res.error);
      else {
        toast.success(res.message ?? "Courier booked");
        setOpen(false);
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" size="sm" className="h-8 text-xs">
          <Truck className="mr-1.5 size-3.5" />
          {order.trackingCode ? "Dispatch" : "Ship"}
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-background">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">
            Book Courier — {order.orderNo}
          </DialogTitle>
          <DialogDescription>
            Book via Steadfast API, Pathao API, or Manual tracking entry.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleBook} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Courier method</Label>
            <Select
              value={provider}
              onValueChange={(v) =>
                setProvider(v as "manual" | "steadfast" | "pathao")
              }
            >
              <SelectTrigger className="bg-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="manual">Manual Courier</SelectItem>
                <SelectItem value="steadfast">Steadfast API</SelectItem>
                <SelectItem value="pathao">Pathao API</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {provider === "manual" && (
            <>
              <div className="space-y-1.5">
                <Label>Courier name</Label>
                <Input
                  value={courierName}
                  onChange={(e) => setCourierName(e.target.value)}
                  className="bg-white"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Tracking number</Label>
                <Input
                  value={trackingCode}
                  onChange={(e) => setTrackingCode(e.target.value)}
                  placeholder="TRK-123456"
                  className="bg-white"
                  required
                />
              </div>
            </>
          )}

          {provider === "pathao" && (
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label>City</Label>
                <Select value={cityId} onValueChange={setCityId}>
                  <SelectTrigger className="bg-white text-xs">
                    <SelectValue placeholder="City" />
                  </SelectTrigger>
                  <SelectContent>
                    {cities.map((c) => (
                      <SelectItem key={c.city_id} value={String(c.city_id)}>
                        {c.city_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Zone</Label>
                <Select value={zoneId} onValueChange={setZoneId} disabled={!cityId}>
                  <SelectTrigger className="bg-white text-xs">
                    <SelectValue placeholder="Zone" />
                  </SelectTrigger>
                  <SelectContent>
                    {zones.map((z) => (
                      <SelectItem key={z.zone_id} value={String(z.zone_id)}>
                        {z.zone_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Area</Label>
                <Select value={areaId} onValueChange={setAreaId} disabled={!zoneId}>
                  <SelectTrigger className="bg-white text-xs">
                    <SelectValue placeholder="Area" />
                  </SelectTrigger>
                  <SelectContent>
                    {areas.map((a) => (
                      <SelectItem key={a.area_id} value={String(a.area_id)}>
                        {a.area_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Delivery fee (BDT)</Label>
              <Input
                type="number"
                min={0}
                value={deliveryFee}
                onChange={(e) => setDeliveryFee(e.target.value)}
                className="bg-white"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Note</Label>
              <Input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Optional note"
                className="bg-white"
              />
            </div>
          </div>

          <Button type="submit" disabled={isPending} className="h-10 w-full">
            {isPending ? "Booking parcel..." : `Confirm via ${provider}`}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function OrdersDispatchTable({
  orders,
  totalCount,
  page,
  pageSize,
  variants,
}: {
  orders: AdminOrderListItem[];
  totalCount: number;
  page: number;
  pageSize: number;
  variants: { id: string; label: string }[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [isPending, startTransition] = useTransition();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [searchInput, setSearchInput] = useState(
    searchParams.get("search") ?? ""
  );
  const [manualOpen, setManualOpen] = useState(false);
  const [refundOrder, setRefundOrder] = useState<AdminOrderListItem | null>(null);
  const [refundNote, setRefundNote] = useState("");

  // Manual order state
  const [mName, setMName] = useState("");
  const [mEmail, setMEmail] = useState("");
  const [mPhone, setMPhone] = useState("");
  const [mDistrict, setMDistrict] = useState("Dhaka");
  const [mThana, setMThana] = useState("");
  const [mLine, setMLine] = useState("");
  const [mVariantId, setMVariantId] = useState(variants[0]?.id ?? "");
  const [mQty, setMQty] = useState("1");

  function pushParams(updates: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (!v || v === "all") next.delete(k);
      else next.set(k, v);
    });
    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  function handleStatusChange(
    orderId: string,
    status: (typeof ORDER_STATUSES)[number]
  ) {
    startTransition(async () => {
      const res = await updateOrderStatusAction({ orderId, status });
      if (res.error) toast.error(res.error);
      else toast.success(res.message ?? "Status updated");
    });
  }

  function handleBulkStatus(
    status: "confirmed" | "processing" | "shipped" | "delivered"
  ) {
    startTransition(async () => {
      const res = await bulkUpdateOrdersStatusAction({
        orderIds: selectedIds,
        status,
      });
      if (res.error) toast.error(res.error);
      else {
        toast.success(res.message ?? "Bulk updated");
        setSelectedIds([]);
      }
    });
  }

  function handleSync(orderId: string) {
    startTransition(async () => {
      const res = await syncCourierStatusAction(orderId);
      if (res.error) toast.error(res.error);
      else toast.success(res.message ?? "Synced");
    });
  }

  function handleCreateManualOrder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    startTransition(async () => {
      const res = await createManualOrderAction({
        fullName: mName,
        email: mEmail,
        phone: mPhone,
        district: mDistrict,
        thana: mThana,
        streetLine: mLine,
        variantId: mVariantId,
        qty: Number(mQty) || 1,
      });
      if (res.error) toast.error(res.error);
      else {
        toast.success(res.message ?? "Order created");
        setManualOpen(false);
      }
    });
  }

  function handleRefundSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!refundOrder) return;
    startTransition(async () => {
      const res = await recordRefundNoteAction({
        orderId: refundOrder.id,
        note: refundNote,
      });
      if (res.error) toast.error(res.error);
      else {
        toast.success(res.message ?? "Refund recorded");
        setRefundOrder(null);
        setRefundNote("");
      }
    });
  }

  const columns = useMemo<ColumnDef<AdminOrderListItem>[]>(
    () => [
      {
        id: "select",
        header: () => (
          <Checkbox
            checked={orders.length > 0 && selectedIds.length === orders.length}
            onCheckedChange={(checked) =>
              setSelectedIds(checked ? orders.map((o) => o.id) : [])
            }
            aria-label="Select all orders"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={selectedIds.includes(row.original.id)}
            onCheckedChange={(checked) =>
              setSelectedIds((prev) =>
                checked
                  ? [...prev, row.original.id]
                  : prev.filter((id) => id !== row.original.id)
              )
            }
            aria-label={`Select ${row.original.orderNo}`}
          />
        ),
      },
      {
        accessorKey: "orderNo",
        header: "Order",
        cell: ({ row }) => (
          <div>
            <div className="font-medium">{row.original.orderNo}</div>
            <div className="text-xs text-muted-foreground">
              {formatDate(row.original.createdAt)}
            </div>
          </div>
        ),
      },
      {
        accessorKey: "customerName",
        header: "Customer",
        cell: ({ row }) => (
          <div>
            <div className="text-sm">{row.original.customerName}</div>
            <div className="text-xs text-muted-foreground">
              {row.original.customerPhone} · {row.original.district}
            </div>
          </div>
        ),
      },
      {
        accessorKey: "total",
        header: "Total",
        cell: ({ row }) => (
          <div>
            <div className="font-medium">{formatBDT(row.original.total)}</div>
            <Badge variant="secondary" className="mt-0.5 text-[10px] capitalize">
              {row.original.paymentStatus}
            </Badge>
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <Select
            disabled={isPending}
            value={row.original.status}
            onValueChange={(val) =>
              handleStatusChange(
                row.original.id,
                val as (typeof ORDER_STATUSES)[number]
              )
            }
          >
            <SelectTrigger className="h-8 w-[126px] text-xs capitalize">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ORDER_STATUSES.map((st) => (
                <SelectItem key={st} value={st} className="capitalize">
                  {st}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ),
      },
      {
        id: "courier",
        header: "Courier",
        cell: ({ row }) =>
          row.original.trackingCode ? (
            <div className="text-xs">
              <div className="font-medium">{row.original.trackingCode}</div>
              <div className="text-muted-foreground capitalize">
                {row.original.courierName} · {row.original.shipmentStatus}
              </div>
            </div>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          ),
      },
      {
        id: "actions",
        header: () => <div className="text-right">Actions</div>,
        cell: ({ row }) => (
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            <CourierDispatchDialog order={row.original} />
            {row.original.consignmentId && row.original.provider !== "manual" && (
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => handleSync(row.original.id)}
                title="Sync courier status"
              >
                <RefreshCw className="size-3.5" />
              </Button>
            )}
            <Button asChild variant="ghost" size="icon-xs" title="Invoice PDF">
              <a href={`/api/account/orders/${row.original.id}/invoice`}>
                <FileText className="size-3.5" />
              </a>
            </Button>
            <Button asChild variant="ghost" size="xs" className="text-[11px]">
              <a href={`/api/admin/orders/${row.original.id}/packing-slip`}>
                Slip
              </a>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              className="text-[11px]"
              onClick={() => setRefundOrder(row.original)}
            >
              Refund
            </Button>
          </div>
        ),
      },
    ],
    [orders, selectedIds, isPending]
  );

  const table = useReactTable({
    data: orders,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  return (
    <div className="space-y-4">
      {/* Search, Filter & Manual Order */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              pushParams({ search: searchInput, page: "1" });
            }}
            className="flex items-center gap-1.5"
          >
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search order # (PKL-...)"
              className="h-9 w-52 bg-white text-xs"
            />
            <Button type="submit" variant="outline" size="icon-sm" className="bg-white">
              <Search className="size-3.5" />
            </Button>
          </form>

          <Select
            value={searchParams.get("status") ?? "all"}
            onValueChange={(val) => pushParams({ status: val, page: "1" })}
          >
            <SelectTrigger className="h-9 w-36 bg-white text-xs capitalize">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {ORDER_STATUSES.map((st) => (
                <SelectItem key={st} value={st} className="capitalize">
                  {st}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Dialog open={manualOpen} onOpenChange={setManualOpen}>
          <DialogTrigger asChild>
            <Button type="button" size="sm" disabled={variants.length === 0}>
              <Plus className="mr-1.5 size-3.5" />
              Manual order
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-background">
            <DialogHeader>
              <DialogTitle className="font-heading text-xl">
                Create Manual COD Order
              </DialogTitle>
              <DialogDescription>
                Server RPC locks stock and calculates BDT totals.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateManualOrder} className="space-y-3">
              <Input
                placeholder="Customer full name"
                value={mName}
                onChange={(e) => setMName(e.target.value)}
                className="bg-white"
                required
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  type="email"
                  placeholder="Email"
                  value={mEmail}
                  onChange={(e) => setMEmail(e.target.value)}
                  className="bg-white"
                  required
                />
                <Input
                  placeholder="017XXXXXXXX"
                  value={mPhone}
                  onChange={(e) => setMPhone(e.target.value)}
                  className="bg-white"
                  required
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Select value={mDistrict} onValueChange={setMDistrict}>
                  <SelectTrigger className="bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {BD_DISTRICTS.map((d) => (
                      <SelectItem key={d} value={d}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  placeholder="Area / Thana"
                  value={mThana}
                  onChange={(e) => setMThana(e.target.value)}
                  className="bg-white"
                  required
                />
              </div>
              <Input
                placeholder="Street address"
                value={mLine}
                onChange={(e) => setMLine(e.target.value)}
                className="bg-white"
                required
              />
              <div className="grid gap-3 sm:grid-cols-4">
                <div className="sm:col-span-3">
                  <Select value={mVariantId} onValueChange={setMVariantId}>
                    <SelectTrigger className="bg-white text-xs">
                      <SelectValue placeholder="Select variant" />
                    </SelectTrigger>
                    <SelectContent>
                      {variants.map((v) => (
                        <SelectItem key={v.id} value={v.id} className="text-xs">
                          {v.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Input
                  type="number"
                  min={1}
                  max={20}
                  value={mQty}
                  onChange={(e) => setMQty(e.target.value)}
                  className="bg-white"
                />
              </div>
              <Button type="submit" disabled={isPending} className="w-full">
                Create COD Order
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Bulk Bar */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-card px-4 py-2.5 text-xs">
          <span className="font-medium">{selectedIds.length} selected</span>
          <div className="flex flex-wrap gap-1.5">
            {(["confirmed", "processing", "shipped", "delivered"] as const).map(
              (st) => (
                <Button
                  key={st}
                  type="button"
                  size="xs"
                  variant="outline"
                  className="bg-white capitalize"
                  onClick={() => handleBulkStatus(st)}
                >
                  Mark {st}
                </Button>
              )
            )}
          </div>
        </div>
      )}

      {/* TanStack Table */}
      <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="py-10 text-center text-xs text-muted-foreground"
                >
                  No orders found matching filters.
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          Page {page} of {totalPages} ({totalCount} total)
        </span>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="xs"
            disabled={page <= 1}
            onClick={() => pushParams({ page: String(page - 1) })}
            className="bg-white"
          >
            Previous
          </Button>
          <Button
            type="button"
            variant="outline"
            size="xs"
            disabled={page >= totalPages}
            onClick={() => pushParams({ page: String(page + 1) })}
            className="bg-white"
          >
            Next
          </Button>
        </div>
      </div>

      {/* Refund Note Dialog */}
      <Dialog
        open={Boolean(refundOrder)}
        onOpenChange={(o) => !o && setRefundOrder(null)}
      >
        <DialogContent className="bg-background">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">
              Record Refund Note — {refundOrder?.orderNo}
            </DialogTitle>
            <DialogDescription>
              Marks payment status as refunded and logs the reason in order
              events.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRefundSubmit} className="space-y-4">
            <Textarea
              rows={3}
              value={refundNote}
              onChange={(e) => setRefundNote(e.target.value)}
              placeholder="Refund transaction details or reason..."
              className="bg-white"
              required
            />
            <Button type="submit" disabled={isPending} className="w-full">
              Save refund note
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
