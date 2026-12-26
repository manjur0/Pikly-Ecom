"use server";

import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth/session";
import { manualCourierAdapter } from "@/lib/couriers/manual";
import { pathaoCourierAdapter } from "@/lib/couriers/pathao";
import { steadfastCourierAdapter } from "@/lib/couriers/steadfast";
import type { CourierAdapter } from "@/lib/couriers/types";
import { sendOrderStatusEmail } from "@/lib/email/send";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  adminBookCourierSchema,
  adminManualOrderSchema,
  adminRefundNoteSchema,
} from "@/lib/validations/admin";
import type { Json } from "@/types/database";

const COURIER_ADAPTERS: Record<"steadfast" | "pathao" | "manual", CourierAdapter> = {
  steadfast: steadfastCourierAdapter,
  pathao: pathaoCourierAdapter,
  manual: manualCourierAdapter,
};

export async function bookCourierShipmentAction(
  input: unknown
): Promise<{ error?: string; message?: string }> {
  const { user } = await requireStaff("/admin/orders");
  const parsed = adminBookCourierSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid booking details." };
  }

  const admin = createAdminClient();
  const [{ data: order }, { data: items }] = await Promise.all([
    admin.from("orders").select("*").eq("id", parsed.data.orderId).maybeSingle(),
    admin.from("order_items").select("*").eq("order_id", parsed.data.orderId),
  ]);

  if (!order) return { error: "Order not found." };
  if (order.status === "cancelled" || order.status === "returned") {
    return { error: `Cannot book shipment for a ${order.status} order.` };
  }

  if (
    parsed.data.provider === "manual" &&
    (!parsed.data.courierName?.trim() || !parsed.data.trackingCode?.trim())
  ) {
    return { error: "Courier name and tracking number are required for manual dispatch." };
  }

  const contact = (order.contact ?? {}) as {
    full_name?: string;
    phone?: string;
    email?: string;
  };
  const address = (order.address ?? {}) as {
    line?: string;
    thana?: string;
    district?: string;
  };
  const fullAddress = `${address.line ?? ""}, ${address.thana ?? ""}, ${address.district ?? ""}`;
  const itemQty = (items ?? []).reduce((sum, i) => sum + i.qty, 0) || 1;
  const codAmount = order.payment_status === "paid" ? 0 : Number(order.total);

  const adapter = COURIER_ADAPTERS[parsed.data.provider];
  let booked;
  try {
    booked = await adapter.bookShipment({
      orderId: order.id,
      orderNo: order.order_no,
      courierName: parsed.data.courierName || parsed.data.provider,
      trackingCode: parsed.data.trackingCode || "",
      codAmount,
      deliveryFee: parsed.data.deliveryFee,
      recipientName: contact.full_name,
      recipientPhone: contact.phone,
      recipientAddress: fullAddress,
      recipientCityId: parsed.data.recipientCityId,
      recipientZoneId: parsed.data.recipientZoneId,
      recipientAreaId: parsed.data.recipientAreaId,
      itemQuantity: itemQty,
      itemDescription: (items ?? []).map((i) => `${i.name} x${i.qty}`).join(", "),
      note: parsed.data.note || undefined,
    });
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Courier booking failed.",
    };
  }

  await admin.from("shipments").insert({
    order_id: order.id,
    provider: booked.provider,
    consignment_id: booked.consignmentId,
    tracking_code: booked.trackingCode,
    status: booked.status,
    cod_amount: codAmount,
    delivery_fee: booked.deliveryFee ?? parsed.data.deliveryFee,
    raw: booked.raw as Json,
  });

  await admin.from("orders").update({ status: "shipped" }).eq("id", order.id);
  await admin.from("order_events").insert({
    order_id: order.id,
    status: "shipped",
    note:
      parsed.data.note ||
      `Booked via ${parsed.data.provider.toUpperCase()} (${booked.trackingCode || booked.consignmentId})`,
    actor_id: user.id,
  });

  await admin.from("audit_logs").insert({
    actor_id: user.id,
    action: "book_courier_shipment",
    entity: "orders",
    entity_id: order.id,
    diff: {
      provider: booked.provider,
      consignment_id: booked.consignmentId,
      tracking_code: booked.trackingCode,
    },
  });

  if (contact.email) {
    await sendOrderStatusEmail({
      orderNo: order.order_no,
      customerEmail: contact.email,
      customerName: contact.full_name ?? "Customer",
      status: "shipped",
      courierName: parsed.data.courierName || parsed.data.provider.toUpperCase(),
      trackingCode: booked.trackingCode || booked.consignmentId,
      note: parsed.data.note || undefined,
    });
  }

  revalidatePath("/admin/orders");
  return {
    message: `Booked ${parsed.data.provider} parcel (${booked.consignmentId}).`,
  };
}

export async function syncCourierStatusAction(
  orderId: string
): Promise<{ error?: string; message?: string }> {
  await requireStaff("/admin/orders");
  const admin = createAdminClient();
  const { data: shipment } = await admin
    .from("shipments")
    .select("*")
    .eq("order_id", orderId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!shipment || !shipment.consignment_id) {
    return { error: "No active courier consignment found for this order." };
  }

  const adapter = COURIER_ADAPTERS[shipment.provider];
  try {
    const synced = await adapter.getTrackingStatus(shipment.consignment_id);
    await admin
      .from("shipments")
      .update({
        status: synced.status,
        raw: synced.raw as Json,
      })
      .eq("id", shipment.id);

    revalidatePath("/admin/orders");
    return { message: `Courier status synced: ${synced.status}` };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Could not sync courier status.",
    };
  }
}

export async function bulkUpdateOrdersStatusAction(input: {
  orderIds: string[];
  status: "confirmed" | "processing" | "shipped" | "delivered";
}): Promise<{ error?: string; message?: string }> {
  const { user } = await requireStaff("/admin/orders");
  if (!input.orderIds.length) return { error: "Select at least one order." };

  const admin = createAdminClient();
  await admin
    .from("orders")
    .update({ status: input.status })
    .in("id", input.orderIds);

  const eventRows = input.orderIds.map((id) => ({
    order_id: id,
    status: input.status,
    note: `Bulk updated to ${input.status} by staff.`,
    actor_id: user.id,
  }));
  await admin.from("order_events").insert(eventRows);

  await admin.from("audit_logs").insert({
    actor_id: user.id,
    action: "bulk_update_orders_status",
    entity: "orders",
    diff: { count: input.orderIds.length, status: input.status },
  });

  revalidatePath("/admin/orders");
  return { message: `Updated ${input.orderIds.length} orders to ${input.status}.` };
}

export async function createManualOrderAction(
  input: unknown
): Promise<{ error?: string; message?: string }> {
  const { user } = await requireStaff("/admin/orders");
  const parsed = adminManualOrderSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid order input." };
  }

  const admin = createAdminClient();
  const { data, error } = await admin.rpc("place_order_cod", {
    p_user_id: null,
    p_contact: {
      full_name: parsed.data.fullName,
      email: parsed.data.email,
      phone: parsed.data.phone,
    },
    p_address: {
      district: parsed.data.district,
      thana: parsed.data.thana,
      line: parsed.data.streetLine,
      note: "Manual order created by staff",
    },
    p_items: [{ variant_id: parsed.data.variantId, qty: parsed.data.qty }],
    p_coupon_code: parsed.data.couponCode || null,
    p_shipping_zone_id: null,
  });

  if (error || !data?.[0]) {
    return { error: error?.message ?? "Failed to create manual order." };
  }

  await admin.from("audit_logs").insert({
    actor_id: user.id,
    action: "create_manual_order",
    entity: "orders",
    entity_id: data[0].order_id,
    diff: { order_no: data[0].order_no, total: data[0].total },
  });

  revalidatePath("/admin/orders");
  return { message: `Manual order ${data[0].order_no} created.` };
}

export async function recordRefundNoteAction(
  input: unknown
): Promise<{ error?: string; message?: string }> {
  const { user } = await requireStaff("/admin/orders");
  const parsed = adminRefundNoteSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Enter a refund note." };
  }

  const admin = createAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("id, status")
    .eq("id", parsed.data.orderId)
    .maybeSingle();

  if (!order) return { error: "Order not found." };

  await admin
    .from("orders")
    .update({ payment_status: "refunded" })
    .eq("id", order.id);

  await admin.from("order_events").insert({
    order_id: order.id,
    status: order.status,
    note: `Refund note: ${parsed.data.note}`,
    actor_id: user.id,
  });

  await admin.from("audit_logs").insert({
    actor_id: user.id,
    action: "record_refund_note",
    entity: "orders",
    entity_id: order.id,
    diff: { note: parsed.data.note },
  });

  revalidatePath("/admin/orders");
  return { message: "Refund note saved." };
}
