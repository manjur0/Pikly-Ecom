"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import {
  addressSchema,
  changePasswordSchema,
  deleteAccountRequestSchema,
  profileSchema,
  returnRequestSchema,
  reviewSchema,
  type AddressInput,
  type ChangePasswordInput,
  type DeleteAccountRequestInput,
  type ProfileInput,
  type ReturnRequestInput,
  type ReviewInput,
} from "@/lib/validations/account";

export interface AccountActionResult {
  error?: string;
  message?: string;
}

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export async function cancelOwnOrderAction(
  orderId: string
): Promise<AccountActionResult> {
  const { user } = await requireUser("/account/orders");
  const supabase = await createClient();

  const { data: order } = await supabase
    .from("orders")
    .select("id, user_id, status, order_no")
    .eq("id", orderId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!order) {
    return { error: "Order not found." };
  }

  if (order.status !== "pending") {
    return {
      error: "Only pending orders can be cancelled. Contact support for help.",
    };
  }

  const admin = createAdminClient();
  const { error } = await admin.rpc("cancel_order_with_restock", {
    p_order_id: order.id,
    p_actor_id: user.id,
    p_note: "Cancelled by customer from account.",
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/account");
  revalidatePath("/account/orders");
  revalidatePath(`/account/orders/${order.id}`);
  return { message: `Order ${order.order_no} has been cancelled.` };
}

export async function toggleWishlistAction(
  productId: string
): Promise<AccountActionResult & { saved?: boolean }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Sign in to save items to your account wishlist." };
  }

  const { data: existing } = await supabase
    .from("wishlists")
    .select("id")
    .eq("user_id", user.id)
    .eq("product_id", productId)
    .maybeSingle();

  if (existing) {
    await supabase
      .from("wishlists")
      .delete()
      .eq("id", existing.id)
      .eq("user_id", user.id);
    revalidatePath("/account");
    revalidatePath("/account/wishlist");
    return { saved: false, message: "Removed from wishlist." };
  }

  const { error } = await supabase.from("wishlists").insert({
    user_id: user.id,
    product_id: productId,
  });

  if (error) {
    return { error: "Could not save item to wishlist." };
  }

  revalidatePath("/account");
  revalidatePath("/account/wishlist");
  return { saved: true, message: "Saved to wishlist." };
}

export async function removeWishlistAction(
  wishlistId: string
): Promise<AccountActionResult> {
  const { user } = await requireUser("/account/wishlist");
  const supabase = await createClient();

  const { error } = await supabase
    .from("wishlists")
    .delete()
    .eq("id", wishlistId)
    .eq("user_id", user.id);

  if (error) {
    return { error: "Could not remove wishlist item." };
  }

  revalidatePath("/account");
  revalidatePath("/account/wishlist");
  return { message: "Item removed from wishlist." };
}

export async function saveAddressAction(
  input: AddressInput
): Promise<AccountActionResult> {
  const { user } = await requireUser("/account/addresses");
  const parsed = addressSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid address." };
  }

  const supabase = await createClient();

  if (parsed.data.isDefault) {
    await supabase
      .from("addresses")
      .update({ is_default: false })
      .eq("user_id", user.id);
  }

  if (parsed.data.id) {
    const { error } = await supabase
      .from("addresses")
      .update({
        name: parsed.data.name,
        phone: parsed.data.phone,
        district: parsed.data.district,
        thana: parsed.data.thana,
        line: parsed.data.line,
        is_default: parsed.data.isDefault,
      })
      .eq("id", parsed.data.id)
      .eq("user_id", user.id);

    if (error) {
      return { error: "Could not update address." };
    }
  } else {
    const { error } = await supabase.from("addresses").insert({
      user_id: user.id,
      name: parsed.data.name,
      phone: parsed.data.phone,
      district: parsed.data.district,
      thana: parsed.data.thana,
      line: parsed.data.line,
      is_default: parsed.data.isDefault,
    });

    if (error) {
      return { error: "Could not save new address." };
    }
  }

  revalidatePath("/account");
  revalidatePath("/account/addresses");
  return { message: "Address saved." };
}

export async function setDefaultAddressAction(
  addressId: string
): Promise<AccountActionResult> {
  const { user } = await requireUser("/account/addresses");
  const supabase = await createClient();

  await supabase
    .from("addresses")
    .update({ is_default: false })
    .eq("user_id", user.id);

  const { error } = await supabase
    .from("addresses")
    .update({ is_default: true })
    .eq("id", addressId)
    .eq("user_id", user.id);

  if (error) {
    return { error: "Could not set default address." };
  }

  revalidatePath("/account");
  revalidatePath("/account/addresses");
  return { message: "Default address updated." };
}

export async function deleteAddressAction(
  addressId: string
): Promise<AccountActionResult> {
  const { user } = await requireUser("/account/addresses");
  const supabase = await createClient();

  const { error } = await supabase
    .from("addresses")
    .delete()
    .eq("id", addressId)
    .eq("user_id", user.id);

  if (error) {
    return { error: "Could not delete address." };
  }

  revalidatePath("/account");
  revalidatePath("/account/addresses");
  return { message: "Address deleted." };
}

export async function submitReviewAction(
  input: ReviewInput
): Promise<AccountActionResult> {
  const { user } = await requireUser("/account/reviews");
  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid review." };
  }

  const supabase = await createClient();

  // Verify the order item belongs to a delivered order of this user
  const { data: orderItem } = await supabase
    .from("order_items")
    .select("id, order_id")
    .eq("id", parsed.data.orderItemId)
    .maybeSingle();

  if (!orderItem) {
    return { error: "Delivered order item not found." };
  }

  const { data: order } = await supabase
    .from("orders")
    .select("id, user_id, status")
    .eq("id", orderItem.order_id)
    .eq("user_id", user.id)
    .eq("status", "delivered")
    .maybeSingle();

  if (!order) {
    return { error: "Only delivered orders can be reviewed." };
  }

  const { data: existingReview } = await supabase
    .from("reviews")
    .select("id")
    .eq("user_id", user.id)
    .eq("order_item_id", parsed.data.orderItemId)
    .maybeSingle();

  if (existingReview) {
    return { error: "You have already reviewed this item." };
  }

  const { error } = await supabase.from("reviews").insert({
    product_id: parsed.data.productId,
    user_id: user.id,
    order_item_id: parsed.data.orderItemId,
    rating: parsed.data.rating,
    body: parsed.data.body,
    images: parsed.data.images,
    status: "pending",
  });

  if (error) {
    return { error: "Could not submit review." };
  }

  revalidatePath("/account/reviews");
  return { message: "Review submitted for moderation." };
}

export async function submitReturnRequestAction(
  input: ReturnRequestInput
): Promise<AccountActionResult> {
  const { user } = await requireUser("/account/returns");
  const parsed = returnRequestSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid return request." };
  }

  const supabase = await createClient();
  const { data: orderItem } = await supabase
    .from("order_items")
    .select("id, order_id")
    .eq("id", parsed.data.orderItemId)
    .maybeSingle();

  if (!orderItem) {
    return { error: "Order item not found." };
  }

  const { data: order } = await supabase
    .from("orders")
    .select("id, user_id, status, created_at")
    .eq("id", orderItem.order_id)
    .eq("user_id", user.id)
    .eq("status", "delivered")
    .maybeSingle();

  if (!order) {
    return { error: "Only delivered items can be returned." };
  }

  if (Date.now() - new Date(order.created_at).getTime() > THIRTY_DAYS_MS) {
    return { error: "Return window (30 days) has expired for this order." };
  }

  const { data: existingReturn } = await supabase
    .from("return_requests")
    .select("id")
    .eq("user_id", user.id)
    .eq("order_item_id", parsed.data.orderItemId)
    .maybeSingle();

  if (existingReturn) {
    return { error: "A return request already exists for this item." };
  }

  const { error } = await supabase.from("return_requests").insert({
    order_item_id: parsed.data.orderItemId,
    user_id: user.id,
    reason: parsed.data.reason,
    images: parsed.data.images,
    status: "requested",
  });

  if (error) {
    return { error: "Could not submit return request." };
  }

  revalidatePath("/account/returns");
  return { message: "Return request submitted. Our team will review it shortly." };
}

export async function updateProfileAction(
  input: ProfileInput
): Promise<AccountActionResult> {
  const { user } = await requireUser("/account/profile");
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid profile details." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.fullName,
      phone: parsed.data.phone || null,
      avatar_url: parsed.data.avatarUrl || null,
    })
    .eq("user_id", user.id);

  if (error) {
    return { error: "Could not update profile." };
  }

  if (user.email) {
    const admin = createAdminClient();
    await admin.from("newsletter_subscribers").upsert(
      {
        email: user.email.toLowerCase(),
        status: parsed.data.newsletterSubscribed ? "active" : "unsubscribed",
      },
      { onConflict: "email" }
    );
  }

  revalidatePath("/account");
  revalidatePath("/account/profile");
  return { message: "Profile updated." };
}

export async function changePasswordAction(
  input: ChangePasswordInput
): Promise<AccountActionResult> {
  await requireUser("/account/security");
  const parsed = changePasswordSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid password." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return { error: error.message };
  }

  return { message: "Password updated successfully." };
}

export async function signOutAllDevicesAction(): Promise<never> {
  await requireUser("/account/security");
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "global" });
  redirect("/login");
}

export async function requestAccountDeletionAction(
  input: DeleteAccountRequestInput
): Promise<AccountActionResult> {
  const { user, profile } = await requireUser("/account/security");
  const parsed = deleteAccountRequestSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please enter a reason." };
  }

  const admin = createAdminClient();
  const fullName = (profile.full_name ?? "Customer").trim();
  const parts = fullName.split(/\s+/);

  await admin.from("contact_messages").insert({
    first_name: parts[0] || "Customer",
    last_name: parts.slice(1).join(" ") || "Account",
    email: user.email ?? "unknown@pikly.com.bd",
    phone: profile.phone,
    subject: `Account Deletion Request (${user.id})`,
    message: parsed.data.reason,
  });

  await admin.from("audit_logs").insert({
    actor_id: user.id,
    action: "account_deletion_requested",
    entity: "profiles",
    entity_id: profile.id,
    diff: { reason: parsed.data.reason },
  });

  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "global" });
  redirect("/login");
}
