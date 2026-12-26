"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { Package, Truck } from "lucide-react";
import { toast } from "sonner";
import {
  trackOrderAction,
  type TrackedOrderResult,
} from "@/app/actions/checkout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { formatBDT, formatDate } from "@/lib/format";
import {
  trackOrderSchema,
  type TrackOrderInput,
} from "@/lib/validations/commerce";

export function TrackOrderClient() {
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<TrackedOrderResult["order"] | null>(null);

  const form = useForm<TrackOrderInput>({
    resolver: zodResolver(trackOrderSchema),
    defaultValues: {
      orderNo: searchParams.get("orderNo") ?? "",
      phone: "",
    },
  });

  function onSubmit(values: TrackOrderInput) {
    startTransition(async () => {
      const res = await trackOrderAction(values);
      if (res.error) {
        setResult(null);
        toast.error(res.error);
      } else if (res.order) {
        setResult(res.order);
      }
    });
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div className="rounded-2xl bg-card p-6 sm:p-8">
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <FieldGroup>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="track-order-no">Order number</FieldLabel>
                <Input
                  id="track-order-no"
                  placeholder="PKL-20261226-ABCD"
                  className="h-10 bg-white"
                  {...form.register("orderNo")}
                />
                <FieldError errors={[form.formState.errors.orderNo]} />
              </Field>

              <Field>
                <FieldLabel htmlFor="track-phone">Phone number</FieldLabel>
                <Input
                  id="track-phone"
                  type="tel"
                  placeholder="017XXXXXXXX"
                  className="h-10 bg-white"
                  {...form.register("phone")}
                />
                <FieldError errors={[form.formState.errors.phone]} />
              </Field>
            </div>
            <Button type="submit" disabled={isPending} className="h-10 w-full">
              {isPending ? "Checking order..." : "Track Order"}
            </Button>
          </FieldGroup>
        </form>
      </div>

      {result && (
        <div className="rounded-2xl bg-white p-6 ring-1 ring-border sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs text-muted-foreground">Order</span>
              <h2 className="font-heading text-2xl font-medium">
                {result.orderNo}
              </h2>
              <p className="text-xs text-muted-foreground">
                Placed {formatDate(result.createdAt)} · {result.thana},{" "}
                {result.district}
              </p>
            </div>
            <Badge className="rounded-full bg-black px-3 py-1 capitalize text-white">
              {result.status}
            </Badge>
          </div>

          {result.shipment && (
            <div className="mt-5 flex items-center gap-3 rounded-xl bg-card p-4 text-xs">
              <Truck className="size-4 shrink-0" />
              <div>
                <div className="font-medium">
                  Courier: {result.shipment.courierName}
                </div>
                {result.shipment.trackingCode && (
                  <div className="text-muted-foreground">
                    Tracking code:{" "}
                    <span className="font-medium text-foreground">
                      {result.shipment.trackingCode}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="mt-6 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Timeline
            </h3>
            <ul className="space-y-3 border-l border-border pl-4">
              {result.events.map((ev, idx) => (
                <li key={idx} className="text-xs">
                  <div className="font-medium capitalize text-foreground">
                    {ev.status}
                  </div>
                  {ev.note && (
                    <div className="text-muted-foreground">{ev.note}</div>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <Separator className="my-5" />

          <div className="space-y-2 text-sm">
            {result.items.map((item, idx) => (
              <div key={idx} className="flex justify-between text-xs">
                <span className="inline-flex items-center gap-1.5">
                  <Package className="size-3.5 text-muted-foreground" />
                  {item.name} ({item.color}, {item.size}) × {item.qty}
                </span>
                <span className="font-medium">
                  {formatBDT(item.unitPrice * item.qty)}
                </span>
              </div>
            ))}
            <div className="flex justify-between pt-2 font-heading text-base font-semibold">
              <span>Total</span>
              <span>{formatBDT(result.total)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
