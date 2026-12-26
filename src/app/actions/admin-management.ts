"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin, requireStaff } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  adminBlogSchema,
  adminCouponSchema,
  adminShippingZoneSchema,
} from "@/lib/validations/admin";
import type { Json, UserRole } from "@/types/database";

export async function toggleCustomerBlockAction(input: {
  profileId: string;
  isBlocked: boolean;
}) {
  const { user } = await requireStaff("/admin/customers");
  const admin = createAdminClient();
  const { error } = await admin
    .from("profiles")
    .update({ is_blocked: input.isBlocked })
    .eq("id", input.profileId);

  if (error) return { error: error.message };

  await admin.from("audit_logs").insert({
    actor_id: user.id,
    action: input.isBlocked ? "block_customer" : "unblock_customer",
    entity: "profiles",
    entity_id: input.profileId,
  });

  revalidatePath("/admin/customers");
  return { message: input.isBlocked ? "Customer blocked." : "Customer unblocked." };
}

export async function moderateReviewAction(input: {
  reviewId: string;
  status?: "pending" | "approved" | "rejected";
  isFeatured?: boolean;
}) {
  const { user } = await requireStaff("/admin/reviews");
  const admin = createAdminClient();
  const updates: {
    status?: "pending" | "approved" | "rejected";
    is_featured?: boolean;
  } = {};
  if (input.status) updates.status = input.status;
  if (typeof input.isFeatured === "boolean") updates.is_featured = input.isFeatured;

  const { error } = await admin
    .from("reviews")
    .update(updates)
    .eq("id", input.reviewId);
  if (error) return { error: error.message };

  await admin.from("audit_logs").insert({
    actor_id: user.id,
    action: "moderate_review",
    entity: "reviews",
    entity_id: input.reviewId,
    diff: updates,
  });

  revalidateTag("reviews", "max");
  revalidatePath("/admin/reviews");
  return { message: "Review updated." };
}

export async function deleteReviewAction(reviewId: string) {
  await requireStaff("/admin/reviews");
  const admin = createAdminClient();
  const { error } = await admin.from("reviews").delete().eq("id", reviewId);
  if (error) return { error: error.message };
  revalidateTag("reviews", "max");
  revalidatePath("/admin/reviews");
  return { message: "Review deleted." };
}

export async function updateReturnStatusAction(input: {
  returnId: string;
  status: "requested" | "approved" | "rejected" | "completed";
  restockItem?: boolean;
}) {
  const { user } = await requireStaff("/admin/returns");
  const admin = createAdminClient();

  const { data: reqRow } = await admin
    .from("return_requests")
    .select("*")
    .eq("id", input.returnId)
    .maybeSingle();

  if (!reqRow) return { error: "Return request not found." };

  await admin
    .from("return_requests")
    .update({ status: input.status })
    .eq("id", reqRow.id);

  if (input.restockItem && input.status === "completed") {
    const { data: orderItem } = await admin
      .from("order_items")
      .select("variant_id, qty, order_id")
      .eq("id", reqRow.order_item_id)
      .maybeSingle();

    if (orderItem?.variant_id) {
      const { data: variant } = await admin
        .from("product_variants")
        .select("stock")
        .eq("id", orderItem.variant_id)
        .maybeSingle();

      if (variant) {
        await admin
          .from("product_variants")
          .update({ stock: variant.stock + orderItem.qty })
          .eq("id", orderItem.variant_id);

        await admin.from("inventory_movements").insert({
          variant_id: orderItem.variant_id,
          change: orderItem.qty,
          reason: "return_completed",
          order_id: orderItem.order_id,
          actor_id: user.id,
        });
      }
    }
  }

  await admin.from("audit_logs").insert({
    actor_id: user.id,
    action: "update_return_status",
    entity: "return_requests",
    entity_id: reqRow.id,
    diff: { status: input.status, restocked: Boolean(input.restockItem) },
  });

  revalidatePath("/admin/returns");
  return { message: `Return marked as ${input.status}.` };
}

export async function updateContactMessageStatusAction(input: {
  messageId: string;
  status: "unread" | "read" | "replied";
}) {
  await requireStaff("/admin/messages");
  const admin = createAdminClient();
  const { error } = await admin
    .from("contact_messages")
    .update({ status: input.status })
    .eq("id", input.messageId);
  if (error) return { error: error.message };
  revalidatePath("/admin/messages");
  return { message: `Message marked as ${input.status}.` };
}

export async function saveCouponAction(input: unknown) {
  const { user } = await requireAdmin("/admin/coupons");
  const parsed = adminCouponSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid coupon." };
  }

  const admin = createAdminClient();
  const payload = {
    code: parsed.data.code,
    type: parsed.data.type,
    value: parsed.data.value,
    min_total: parsed.data.minTotal,
    usage_limit: parsed.data.usageLimit ?? null,
    starts_at: parsed.data.startsAt || null,
    ends_at: parsed.data.endsAt || null,
    is_active: parsed.data.isActive,
  };

  if (parsed.data.id) {
    const { error } = await admin
      .from("coupons")
      .update(payload)
      .eq("id", parsed.data.id);
    if (error) return { error: error.message };
  } else {
    const { error } = await admin.from("coupons").insert(payload);
    if (error) return { error: error.message };
  }

  await admin.from("audit_logs").insert({
    actor_id: user.id,
    action: parsed.data.id ? "update_coupon" : "create_coupon",
    entity: "coupons",
    diff: payload,
  });

  revalidatePath("/admin/coupons");
  return { message: `Coupon ${payload.code} saved.` };
}

export async function deleteCouponAction(couponId: string) {
  const { user } = await requireAdmin("/admin/coupons");
  const admin = createAdminClient();
  const { error } = await admin.from("coupons").delete().eq("id", couponId);
  if (error) return { error: error.message };
  await admin.from("audit_logs").insert({
    actor_id: user.id,
    action: "delete_coupon",
    entity: "coupons",
    entity_id: couponId,
  });
  revalidatePath("/admin/coupons");
  return { message: "Coupon deleted." };
}

export async function saveSiteContentAction(input: {
  key: string;
  valueJson: string;
}) {
  const { user } = await requireAdmin("/admin/content");
  let parsedValue: Json;
  try {
    parsedValue = JSON.parse(input.valueJson) as Json;
  } catch {
    return { error: "Content must be valid JSON." };
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from("site_content")
    .upsert({ key: input.key.trim(), value: parsedValue }, { onConflict: "key" });
  if (error) return { error: error.message };

  await admin.from("audit_logs").insert({
    actor_id: user.id,
    action: "update_site_content",
    entity: "site_content",
    entity_id: input.key,
  });

  revalidateTag("content", "max");
  revalidatePath("/admin/content");
  return { message: `Content "${input.key}" updated.` };
}

export async function saveBlogPostAction(input: unknown) {
  const { user } = await requireAdmin("/admin/blog");
  const parsed = adminBlogSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid blog post." };
  }

  const admin = createAdminClient();
  const payload = {
    title: parsed.data.title,
    slug: parsed.data.slug,
    type: parsed.data.type,
    cover: parsed.data.cover || null,
    read_minutes: parsed.data.readMinutes,
    status: parsed.data.status,
    published_at:
      parsed.data.status === "published" ? new Date().toISOString() : null,
    content: {
      excerpt: parsed.data.excerpt || "",
      bodyHtml: parsed.data.bodyHtml,
    },
  };

  if (parsed.data.id) {
    const { error } = await admin
      .from("blog_posts")
      .update(payload)
      .eq("id", parsed.data.id);
    if (error) return { error: error.message };
  } else {
    const { error } = await admin.from("blog_posts").insert(payload);
    if (error) return { error: error.message };
  }

  await admin.from("audit_logs").insert({
    actor_id: user.id,
    action: parsed.data.id ? "update_blog_post" : "create_blog_post",
    entity: "blog_posts",
    diff: { title: payload.title, status: payload.status },
  });

  revalidateTag("blog", "max");
  revalidatePath("/admin/blog");
  return { message: `Blog post "${payload.title}" saved.` };
}

export async function deleteBlogPostAction(postId: string) {
  const { user } = await requireAdmin("/admin/blog");
  const admin = createAdminClient();
  const { error } = await admin.from("blog_posts").delete().eq("id", postId);
  if (error) return { error: error.message };
  await admin.from("audit_logs").insert({
    actor_id: user.id,
    action: "delete_blog_post",
    entity: "blog_posts",
    entity_id: postId,
  });
  revalidateTag("blog", "max");
  revalidatePath("/admin/blog");
  return { message: "Blog post deleted." };
}

export async function saveShippingZoneAction(input: unknown) {
  const { user } = await requireAdmin("/admin/settings");
  const parsed = adminShippingZoneSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid shipping zone." };
  }

  const districts = parsed.data.districtsText
    .split(",")
    .map((d) => d.trim())
    .filter(Boolean);

  const admin = createAdminClient();
  const payload = {
    name: parsed.data.name,
    districts,
    fee: parsed.data.fee,
    is_active: parsed.data.isActive,
  };

  if (parsed.data.id) {
    const { error } = await admin
      .from("shipping_zones")
      .update(payload)
      .eq("id", parsed.data.id);
    if (error) return { error: error.message };
  } else {
    const { error } = await admin.from("shipping_zones").insert(payload);
    if (error) return { error: error.message };
  }

  await admin.from("audit_logs").insert({
    actor_id: user.id,
    action: "save_shipping_zone",
    entity: "shipping_zones",
    diff: payload,
  });

  revalidatePath("/admin/settings");
  return { message: `Shipping zone "${payload.name}" saved.` };
}

export async function deleteShippingZoneAction(zoneId: string) {
  await requireAdmin("/admin/settings");
  const admin = createAdminClient();
  const { error } = await admin.from("shipping_zones").delete().eq("id", zoneId);
  if (error) return { error: error.message };
  revalidatePath("/admin/settings");
  return { message: "Shipping zone deleted." };
}

export async function saveStoreSettingsAction(input: {
  key: string;
  valueJson: string;
  isPublic: boolean;
}) {
  const { user } = await requireAdmin("/admin/settings");
  let value: Json;
  try {
    value = JSON.parse(input.valueJson) as Json;
  } catch {
    return { error: "Settings value must be valid JSON." };
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from("settings")
    .upsert(
      { key: input.key.trim(), value, is_public: input.isPublic },
      { onConflict: "key" }
    );
  if (error) return { error: error.message };

  await admin.from("audit_logs").insert({
    actor_id: user.id,
    action: "update_settings",
    entity: "settings",
    entity_id: input.key,
  });

  revalidatePath("/admin/settings");
  return { message: `Setting "${input.key}" updated.` };
}

export async function updateStaffRoleAction(input: {
  profileId: string;
  role: UserRole;
}) {
  const { user } = await requireAdmin("/admin/staff");
  const admin = createAdminClient();

  const { data: target } = await admin
    .from("profiles")
    .select("user_id, role")
    .eq("id", input.profileId)
    .maybeSingle();

  if (!target) return { error: "Profile not found." };
  if (target.user_id === user.id && input.role !== "admin") {
    return { error: "You cannot demote your own admin account." };
  }

  const { error } = await admin
    .from("profiles")
    .update({ role: input.role })
    .eq("id", input.profileId);

  if (error) return { error: error.message };

  await admin.from("audit_logs").insert({
    actor_id: user.id,
    action: "update_staff_role",
    entity: "profiles",
    entity_id: input.profileId,
    diff: { from: target.role, to: input.role },
  });

  revalidatePath("/admin/staff");
  return { message: `Role updated to ${input.role}.` };
}
