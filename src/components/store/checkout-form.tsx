"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Banknote, Lock, ShoppingBag, Tag, Truck, X } from "lucide-react";
import { toast } from "sonner";
import { applyCouponAction } from "@/app/actions/cart";
import { placeOrderAction } from "@/app/actions/checkout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useCartStore } from "@/features/cart/cart-store";
import type { ShippingZoneRow } from "@/lib/data/commerce";
import { formatBDT } from "@/lib/format";
import {
  BD_DISTRICTS,
  checkoutSchema,
  type CheckoutInput,
} from "@/lib/validations/commerce";

export function CheckoutForm({
  shippingZones,
  defaultUser,
}: {
  shippingZones: ShippingZoneRow[];
  defaultUser: { fullName: string; email: string; phone: string } | null;
}) {
  const router = useRouter();
  const [isSubmitting, startSubmit] = useTransition();
  const [isApplyingCoupon, startCouponTransition] = useTransition();
  const [couponInput, setCouponInput] = useState("");

  const items = useCartStore((s) => s.items);
  const couponCode = useCartStore((s) => s.couponCode);
  const discountAmount = useCartStore((s) => s.discountAmount);
  const setCoupon = useCartStore((s) => s.setCoupon);
  const clearCoupon = useCartStore((s) => s.clearCoupon);
  const clearCart = useCartStore((s) => s.clearCart);

  const form = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: defaultUser?.fullName ?? "",
      email: defaultUser?.email ?? "",
      phone: defaultUser?.phone ?? "",
      district: "Dhaka",
      thana: "",
      streetLine: "",
      note: "",
      shippingZoneId: shippingZones[0]?.id ?? "",
      couponCode: couponCode ?? "",
      items: items.map((i) => ({ variantId: i.variantId, qty: i.qty })),
    },
  });

  // Sync cart items & coupon into form state
  useEffect(() => {
    form.setValue(
      "items",
      items.map((i) => ({ variantId: i.variantId, qty: i.qty }))
    );
  }, [items, form]);

  useEffect(() => {
    form.setValue("couponCode", couponCode ?? "");
  }, [couponCode, form]);

  const selectedDistrict = useWatch({ control: form.control, name: "district" });
  const selectedZoneId = useWatch({
    control: form.control,
    name: "shippingZoneId",
  });

  // Automatically pick matching shipping zone when district changes
  useEffect(() => {
    const matched =
      shippingZones.find((z) => z.districts.includes(selectedDistrict)) ??
      shippingZones[shippingZones.length - 1];
    if (matched && matched.id !== selectedZoneId) {
      form.setValue("shippingZoneId", matched.id);
    }
  }, [selectedDistrict, shippingZones, selectedZoneId, form]);

  const activeZone =
    shippingZones.find((z) => z.id === selectedZoneId) ??
    shippingZones.find((z) => z.districts.includes(selectedDistrict)) ??
    shippingZones[0];

  const shippingFee = activeZone ? Number(activeZone.fee) : 150;
  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
  const total = Math.max(subtotal - discountAmount + shippingFee, 0);

  function handleApplyCoupon() {
    if (!couponInput.trim()) return;
    startCouponTransition(async () => {
      const res = await applyCouponAction({
        code: couponInput,
        items: items.map((i) => ({ variantId: i.variantId, qty: i.qty })),
      });
      if (res.error) {
        toast.error(res.error);
      } else if (res.code) {
        setCoupon(res.code, res.discount ?? 0);
        setCouponInput("");
        toast.success(`Coupon ${res.code} applied`);
      }
    });
  }

  function onSubmit(values: CheckoutInput) {
    startSubmit(async () => {
      const result = await placeOrderAction({
        ...values,
        couponCode: couponCode ?? "",
        items: items.map((i) => ({ variantId: i.variantId, qty: i.qty })),
      });

      if (result.error || !result.orderNo) {
        toast.error(result.error ?? "Checkout could not be completed.");
        return;
      }

      clearCart();
      toast.success(`Order ${result.orderNo} placed!`);
      router.push(`/order/success/${encodeURIComponent(result.orderNo)}`);
    });
  }

  if (items.length === 0) {
    return (
      <div className="mt-10 rounded-2xl bg-card/70 px-6 py-16 text-center">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-white">
          <ShoppingBag className="size-5 text-muted-foreground" />
        </div>
        <h2 className="mt-4 font-heading text-2xl font-medium">
          Your bag is empty
        </h2>
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
          Add items to your bag before proceeding to Cash on Delivery checkout.
        </p>
        <Button asChild className="mt-6 h-10 px-6">
          <Link href="/shop">Shop collection</Link>
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="mt-8 grid gap-8 lg:grid-cols-12"
      noValidate
    >
      {/* Left: Contact, Address, Delivery & Payment */}
      <div className="space-y-6 lg:col-span-7">
        {/* Contact */}
        <section className="rounded-2xl bg-white p-6 ring-1 ring-border/70">
          <h2 className="font-heading text-xl font-medium">
            1. Contact details
          </h2>
          <FieldGroup className="mt-4">
            <Field>
              <FieldLabel htmlFor="checkout-name">Full name</FieldLabel>
              <Input
                id="checkout-name"
                placeholder="Farhana Rahman"
                className="h-10 bg-background"
                {...form.register("fullName")}
              />
              <FieldError errors={[form.formState.errors.fullName]} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="checkout-email">Email</FieldLabel>
                <Input
                  id="checkout-email"
                  type="email"
                  placeholder="you@example.com"
                  className="h-10 bg-background"
                  {...form.register("email")}
                />
                <FieldError errors={[form.formState.errors.email]} />
              </Field>
              <Field>
                <FieldLabel htmlFor="checkout-phone">
                  Mobile number (Bangladesh)
                </FieldLabel>
                <Input
                  id="checkout-phone"
                  type="tel"
                  placeholder="017XXXXXXXX"
                  className="h-10 bg-background"
                  {...form.register("phone")}
                />
                <FieldError errors={[form.formState.errors.phone]} />
              </Field>
            </div>
          </FieldGroup>
        </section>

        {/* Shipping Address */}
        <section className="rounded-2xl bg-white p-6 ring-1 ring-border/70">
          <h2 className="font-heading text-xl font-medium">
            2. Delivery address
          </h2>
          <FieldGroup className="mt-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel>District</FieldLabel>
                <Select
                  value={selectedDistrict}
                  onValueChange={(val) => form.setValue("district", val)}
                >
                  <SelectTrigger className="h-10 bg-background">
                    <SelectValue placeholder="Select district" />
                  </SelectTrigger>
                  <SelectContent>
                    {BD_DISTRICTS.map((dist) => (
                      <SelectItem key={dist} value={dist}>
                        {dist}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError errors={[form.formState.errors.district]} />
              </Field>

              <Field>
                <FieldLabel htmlFor="checkout-thana">Area / Thana</FieldLabel>
                <Input
                  id="checkout-thana"
                  placeholder="Banani, Dhanmondi, Uttara..."
                  className="h-10 bg-background"
                  {...form.register("thana")}
                />
                <FieldError errors={[form.formState.errors.thana]} />
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="checkout-line">
                House, road, apartment details
              </FieldLabel>
              <Input
                id="checkout-line"
                placeholder="House 14, Road 11, Block F"
                className="h-10 bg-background"
                {...form.register("streetLine")}
              />
              <FieldError errors={[form.formState.errors.streetLine]} />
            </Field>

            <Field>
              <FieldLabel htmlFor="checkout-note">
                Delivery note (optional)
              </FieldLabel>
              <Textarea
                id="checkout-note"
                rows={2}
                placeholder="Call before arriving, leave with security..."
                className="bg-background"
                {...form.register("note")}
              />
            </Field>
          </FieldGroup>
        </section>

        {/* Delivery Zone */}
        <section className="rounded-2xl bg-white p-6 ring-1 ring-border/70">
          <div className="flex items-center gap-2">
            <Truck className="size-4 text-muted-foreground" />
            <h2 className="font-heading text-xl font-medium">
              3. Delivery zone
            </h2>
          </div>

          <RadioGroup
            value={selectedZoneId}
            onValueChange={(val) => form.setValue("shippingZoneId", val)}
            className="mt-4 grid gap-3 sm:grid-cols-2"
          >
            {shippingZones.map((zone) => (
              <Label
                key={zone.id}
                htmlFor={`zone-${zone.id}`}
                className="flex cursor-pointer items-center justify-between rounded-xl border border-border bg-background p-4 has-[[data-state=checked]]:border-black has-[[data-state=checked]]:bg-card/60"
              >
                <div className="flex items-center gap-3">
                  <RadioGroupItem id={`zone-${zone.id}`} value={zone.id} />
                  <div>
                    <div className="text-sm font-medium">{zone.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {zone.name.toLowerCase().includes("inside")
                        ? "24–48 hours"
                        : "2–4 business days"}
                    </div>
                  </div>
                </div>
                <span className="font-heading text-sm font-semibold">
                  {formatBDT(Number(zone.fee))}
                </span>
              </Label>
            ))}
          </RadioGroup>
        </section>

        {/* Payment Method (COD Only at Launch) */}
        <section className="rounded-2xl bg-white p-6 ring-1 ring-border/70">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Banknote className="size-4 text-muted-foreground" />
              <h2 className="font-heading text-xl font-medium">
                4. Payment method
              </h2>
            </div>
            <Badge variant="secondary" className="rounded-full text-[11px]">
              BDT (৳)
            </Badge>
          </div>

          <div className="mt-4 rounded-xl border border-black bg-card/60 p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">
                Cash on Delivery (COD)
              </span>
              <Badge className="rounded-full bg-black text-white">Active</Badge>
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">
              Pay in cash when your parcel arrives. Online payments (SSLCommerz &amp;
              bKash) will be enabled after merchant activation.
            </p>
          </div>
        </section>
      </div>

      {/* Right: Summary & Place Order */}
      <aside className="h-fit rounded-2xl bg-card p-6 lg:col-span-5">
        <h2 className="font-heading text-xl font-medium">Order summary</h2>

        <div className="mt-4 space-y-3">
          {items.map((item) => (
            <div
              key={item.variantId}
              className="flex items-center justify-between gap-3 rounded-xl bg-white p-3"
            >
              <div className="flex items-center gap-3">
                <Image
                  src={item.image}
                  alt={item.name}
                  width={52}
                  height={52}
                  className="size-13 rounded-lg bg-card object-cover"
                />
                <div>
                  <p className="text-xs font-medium">{item.name}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {item.color} · {item.size} × {item.qty}
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold">
                {formatBDT(item.unitPrice * item.qty)}
              </span>
            </div>
          ))}
        </div>

        {/* Coupon Box */}
        <div className="mt-5">
          {couponCode ? (
            <div className="flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Tag className="size-3.5" />
                {couponCode} (-{formatBDT(discountAmount)})
              </span>
              <button
                type="button"
                onClick={clearCoupon}
                aria-label="Remove coupon"
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Input
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Coupon code (e.g. PIKLY10)"
                className="h-10 bg-white text-xs"
              />
              <Button
                type="button"
                variant="outline"
                disabled={isApplyingCoupon}
                onClick={handleApplyCoupon}
                className="h-10 bg-white px-4 text-xs"
              >
                Apply
              </Button>
            </div>
          )}
        </div>

        <Separator className="my-5" />

        <div className="space-y-2.5 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal</span>
            <span>{formatBDT(subtotal)}</span>
          </div>
          {discountAmount > 0 && (
            <div className="flex justify-between text-foreground">
              <span>Coupon discount</span>
              <span>-{formatBDT(discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between text-muted-foreground">
            <span>Delivery ({activeZone?.name})</span>
            <span>{formatBDT(shippingFee)}</span>
          </div>
          <Separator className="my-2" />
          <div className="flex justify-between font-heading text-lg font-semibold">
            <span>Total payable (COD)</span>
            <span>{formatBDT(total)}</span>
          </div>
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="mt-6 h-11 w-full text-sm"
        >
          <Lock className="mr-2 size-3.5" />
          {isSubmitting
            ? "Confirming order..."
            : `Place COD Order · ${formatBDT(total)}`}
        </Button>

        <p className="mt-3 text-center text-[11px] text-muted-foreground">
          All prices and discounts are verified server-side in BDT before order
          creation.
        </p>
      </aside>
    </form>
  );
}
