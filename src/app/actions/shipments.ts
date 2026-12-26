"use server";

import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth/session";
import { manualCourierAdapter } from "@/lib/couriers/manual";
import { sendOrderStatusEmail } from "@/lib/email/send";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  manualShipmentSchema,
  updateOrderStatusSchema,
  type ManualShipmentInput,
  type UpdateOrderStatusInput,
} from "@/lib/validations/commerce";
import type { Json } from "@/types/database";

export interface ShipmentActionResult {
  error?: string;
  message?: string;
}

export async function createManualShipmentAction(
  input: ManualShipmentInput
): Promise<ShipmentActionResult> {
  const { user } = await requireStaff("/admin/orders");

  const parsed = manualShipmentSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid shipment details.",
    };
  }

  const admin = createAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("*")
    .eq("id", parsed.data.orderId)
    .maybeSingle();

  if (!order) {
    return { error: "Order not found." };
  }

  if (order.status === "cancelled" || order.status === "returned") {
    return { error: `Cannot ship an order that is ${order.status}.` };
  }

  const booked = await manualCourierAdapter.bookShipment({
    orderId: order.id,
    orderNo: order.order_no,
    courierName: parsed.data.courierName,
    trackingCode: parsed.data.trackingCode,
    codAmount: order.payment_status === "paid" ? 0 : Number(order.total),
    deliveryFee: parsed.data.deliveryFee,
    note: parsed.data.note,
  });

  const { error: shipmentError } = await admin.from("shipments").insert({
    order_id: order.id,
    provider: booked.provider,
    consignment_id: booked.consignmentId,
    tracking_code: booked.trackingCode,
    status: booked.status,
    cod_amount: order.payment_status === "paid" ? 0 : Number(order.total),
    delivery_fee: parsed.data.deliveryFee,
    raw: booked.raw as Json,
  });

  if (shipmentError) {
    return { error: "Failed to save shipment record." };
  }

  await admin
    .from("orders")
    .update({ status: "shipped" })
    .eq("id", order.id);

  await admin.from("order_events").insert({
    order_id: order.id,
    status: "shipped",
    note:
      parsed.data.note ||
      `Shipped via ${parsed.data.courierName} (${booked.trackingCode})`,
    actor_id: user.id,
  });

  await admin.from("audit_logs").insert({
    actor_id: user.id,
    action: "create_manual_shipment",
    entity: "orders",
    entity_id: order.id,
    diff: {
      courier: parsed.data.courierName,
      tracking_code: booked.trackingCode,
    },
  });

  const contact = (order.contact ?? {}) as {
    email?: string;
    full_name?: string;
  };
  if (contact.email) {
    await sendOrderStatusEmail({
      orderNo: order.order_no,
      customerEmail: contact.email,
      customerName: contact.full_name ?? "Customer",
      status: "shipped",
      courierName: parsed.data.courierName,
      trackingCode: booked.trackingCode,
      note: parsed.data.note || undefined,
    });
  }

  revalidatePath("/admin/orders");
  return { message: `Manual shipment recorded for ${order.order_no}.` };
}

export async function updateOrderStatusAction(
  input: UpdateOrderStatusInput
): Promise<ShipmentActionResult> {
  const { user } = await requireStaff("/admin/orders");

  const parsed = updateOrderStatusSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid status update." };
  }

  const admin = createAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("*")
    .eq("id", parsed.data.orderId)
    .maybeSingle();

  if (!order) {
    return { error: "Order not found." };
  }

  if (parsed.data.status === "cancelled") {
    const { error: cancelErr } = await admin.rpc("cancel_order_with_restock", {
      p_order_id: order.id,
      p_actor_id: user.id,
      p_note: parsed.data.note || "Cancelled by staff",
    });
    if (cancelErr) {
      return { error: cancelErr.message };
    }
  } else {
    const updates: { status: typeof parsed.data.status; payment_status?: "paid" } = {
      status: parsed.data.status,
    };
    if (parsed.data.status === "delivered" && order.payment_status === "unpaid") {
      updates.payment_status = "paid";
      await admin
        .from("payments")
        .update({ status: "paid" })
        .eq("order_id", order.id)
        .eq("provider", "cod");
    }

    await admin.from("orders").update(updates).eq("id", order.id);
    await admin.from("order_events").insert({
      order_id: order.id,
      status: parsed.data.status,
      note: parsed.data.note || `Status updated to ${parsed.data.status}.`,
      actor_id: user.id,
    });
  }

  await admin.from("audit_logs").insert({
    actor_id: user.id,
    action: "update_order_status",
    entity: "orders",
    entity_id: order.id,
    diff: { from: order.status, to: parsed.data.status },
  });

  const contact = (order.contact ?? {}) as {
    email?: string;
    full_name?: string;
  };
  if (contact.email) {
    await sendOrderStatusEmail({
      orderNo: order.order_no,
      customerEmail: contact.email,
      customerName: contact.full_name ?? "Customer",
      status: parsed.data.status,
      note: parsed.data.note || undefined,
    });
  }

  revalidatePath("/admin/orders");
  return { message: `Order ${order.order_no} updated to ${parsed.data.status}.` };
}
