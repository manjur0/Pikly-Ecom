"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { requireStaff } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  adminCategorySchema,
  adminProductSchema,
  inventoryAdjustSchema,
} from "@/lib/validations/admin";

export async function saveProductAction(
  input: unknown
): Promise<{ error?: string; message?: string }> {
  const { user } = await requireStaff("/admin/products");
  const parsed = adminProductSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid product data." };
  }

  const admin = createAdminClient();
  const data = parsed.data;
  let productId = data.id;

  const payload = {
    name: data.name,
    slug: data.slug,
    category_id: data.categoryId || null,
    description: data.description || null,
    material: data.material || null,
    care: data.care || null,
    warranty: data.warranty || null,
    price: data.price,
    compare_price: data.comparePrice ?? null,
    badge: data.badge || null,
    status: data.status,
  };

  if (productId) {
    const { error } = await admin
      .from("products")
      .update(payload)
      .eq("id", productId);
    if (error) return { error: error.message };
  } else {
    const { data: created, error } = await admin
      .from("products")
      .insert(payload)
      .select("id")
      .single();
    if (error || !created) {
      return { error: error?.message ?? "Could not create product." };
    }
    productId = created.id;
  }

  // Sync product images cleanly in order
  await admin.from("product_images").delete().eq("product_id", productId);
  if (data.images.length > 0) {
    await admin.from("product_images").insert(
      data.images.map((img, idx) => ({
        product_id: productId!,
        path: img.path,
        alt: img.alt || data.name,
        color: img.color || null,
        sort_order: idx,
      }))
    );
  }

  // Upsert variants by SKU
  for (const variant of data.variants) {
    await admin.from("product_variants").upsert(
      {
        id: variant.id,
        product_id: productId!,
        size: variant.size,
        color: variant.color,
        sku: variant.sku,
        price_override: variant.priceOverride ?? null,
        stock: variant.stock,
      },
      { onConflict: "sku" }
    );
  }

  await admin.from("audit_logs").insert({
    actor_id: user.id,
    action: data.id ? "update_product" : "create_product",
    entity: "products",
    entity_id: productId,
    diff: { name: data.name, price: data.price, status: data.status },
  });

  revalidateTag("products", "max");
  revalidatePath("/admin/products");
  revalidatePath("/admin/inventory");
  return { message: `Product "${data.name}" saved.` };
}

export async function deleteProductAction(
  productId: string
): Promise<{ error?: string; message?: string }> {
  const { user } = await requireStaff("/admin/products");
  const admin = createAdminClient();
  const { error } = await admin.from("products").delete().eq("id", productId);
  if (error) return { error: error.message };

  await admin.from("audit_logs").insert({
    actor_id: user.id,
    action: "delete_product",
    entity: "products",
    entity_id: productId,
  });

  revalidateTag("products", "max");
  revalidatePath("/admin/products");
  revalidatePath("/admin/inventory");
  return { message: "Product deleted." };
}

export async function importProductsCsvAction(
  csvText: string
): Promise<{ error?: string; message?: string }> {
  const { user } = await requireStaff("/admin/products");
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return { error: "CSV must include a header row and at least one product row." };
  }

  const admin = createAdminClient();
  let imported = 0;

  for (const row of lines.slice(1)) {
    const [name, slug, priceStr, statusRaw, sku, size, color, stockStr] = row
      .split(",")
      .map((cell) => cell.trim());

    if (!name || !slug || !priceStr) continue;
    const price = Number(priceStr);
    if (Number.isNaN(price) || price < 0) continue;

    const status =
      statusRaw === "published" || statusRaw === "archived"
        ? statusRaw
        : "draft";

    const { data: prod } = await admin
      .from("products")
      .upsert({ name, slug, price, status }, { onConflict: "slug" })
      .select("id")
      .single();

    if (prod && sku) {
      await admin.from("product_variants").upsert(
        {
          product_id: prod.id,
          sku,
          size: size || "M",
          color: color || "Charcoal",
          stock: Math.max(0, Number(stockStr) || 0),
        },
        { onConflict: "sku" }
      );
    }
    imported += 1;
  }

  await admin.from("audit_logs").insert({
    actor_id: user.id,
    action: "import_products_csv",
    entity: "products",
    diff: { imported },
  });

  revalidateTag("products", "max");
  revalidatePath("/admin/products");
  revalidatePath("/admin/inventory");
  return { message: `Imported ${imported} products from CSV.` };
}

export async function adjustInventoryAction(
  input: unknown
): Promise<{ error?: string; message?: string }> {
  const { user } = await requireStaff("/admin/inventory");
  const parsed = inventoryAdjustSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid adjustment." };
  }

  const admin = createAdminClient();
  const { data: variant } = await admin
    .from("product_variants")
    .select("id, stock, sku")
    .eq("id", parsed.data.variantId)
    .maybeSingle();

  if (!variant) return { error: "Variant not found." };

  const nextStock = variant.stock + parsed.data.change;
  if (nextStock < 0) {
    return { error: "Stock cannot be reduced below 0." };
  }

  await admin
    .from("product_variants")
    .update({ stock: nextStock })
    .eq("id", variant.id);

  await admin.from("inventory_movements").insert({
    variant_id: variant.id,
    change: parsed.data.change,
    reason: parsed.data.reason,
    actor_id: user.id,
  });

  revalidateTag("products", "max");
  revalidatePath("/admin/inventory");
  return { message: `Adjusted ${variant.sku} stock to ${nextStock}.` };
}

export async function saveCategoryAction(
  input: unknown
): Promise<{ error?: string; message?: string }> {
  const { user } = await requireStaff("/admin/categories");
  const parsed = adminCategorySchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid category." };
  }

  const admin = createAdminClient();
  const payload = {
    name: parsed.data.name,
    slug: parsed.data.slug,
    image: parsed.data.image || null,
    sort_order: parsed.data.sortOrder,
    is_active: parsed.data.isActive,
  };

  if (parsed.data.id) {
    const { error } = await admin
      .from("categories")
      .update(payload)
      .eq("id", parsed.data.id);
    if (error) return { error: error.message };
  } else {
    const { error } = await admin.from("categories").insert(payload);
    if (error) return { error: error.message };
  }

  await admin.from("audit_logs").insert({
    actor_id: user.id,
    action: parsed.data.id ? "update_category" : "create_category",
    entity: "categories",
    diff: payload,
  });

  revalidateTag("categories", "max");
  revalidatePath("/admin/categories");
  return { message: `Category "${parsed.data.name}" saved.` };
}

export async function deleteCategoryAction(
  categoryId: string
): Promise<{ error?: string; message?: string }> {
  const { user } = await requireStaff("/admin/categories");
  const admin = createAdminClient();
  const { error } = await admin.from("categories").delete().eq("id", categoryId);
  if (error) return { error: error.message };

  await admin.from("audit_logs").insert({
    actor_id: user.id,
    action: "delete_category",
    entity: "categories",
    entity_id: categoryId,
  });

  revalidateTag("categories", "max");
  revalidatePath("/admin/categories");
  return { message: "Category deleted." };
}
