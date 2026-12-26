import "server-only";

import { requireAdmin, requireStaff } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSupabasePublicEnvOrNull } from "@/lib/supabase/env";

function hasAdminDb() {
  return Boolean(
    getSupabasePublicEnvOrNull() && process.env.SUPABASE_SECRET_KEY?.trim()
  );
}

export async function getAdminOverviewData() {
  await requireStaff("/admin");
  if (!hasAdminDb()) {
    return {
      todaySales: 0,
      monthSales: 0,
      totalOrders: 0,
      aov: 0,
      newCustomers: 0,
      chartData: [] as { date: string; revenue: number; orders: number }[],
      lowStockVariants: [] as {
        id: string;
        sku: string;
        size: string;
        color: string;
        stock: number;
        productName: string;
      }[],
      recentOrders: [] as {
        id: string;
        orderNo: string;
        customerName: string;
        total: number;
        status: string;
        createdAt: string;
      }[],
    };
  }

  const admin = createAdminClient();
  const now = new Date();
  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const fourteenDaysAgo = new Date(now.getTime() - 13 * 24 * 60 * 60 * 1000);

  const [ordersRes, profilesRes, lowStockRes, productsRes] = await Promise.all([
    admin
      .from("orders")
      .select("id, order_no, total, status, contact, created_at")
      .order("created_at", { ascending: false })
      .limit(200),
    admin
      .from("profiles")
      .select("id, created_at")
      .gte("created_at", startOfMonth.toISOString()),
    admin
      .from("product_variants")
      .select("id, sku, size, color, stock, product_id")
      .lte("stock", 5)
      .order("stock", { ascending: true })
      .limit(10),
    admin.from("products").select("id, name"),
  ]);

  const orders = (ordersRes.data ?? []).filter((o) => o.status !== "cancelled");
  const todaySales = orders
    .filter((o) => new Date(o.created_at) >= startOfDay)
    .reduce((sum, o) => sum + Number(o.total), 0);
  const monthSales = orders
    .filter((o) => new Date(o.created_at) >= startOfMonth)
    .reduce((sum, o) => sum + Number(o.total), 0);
  const totalSalesAll = orders.reduce((sum, o) => sum + Number(o.total), 0);
  const aov = orders.length > 0 ? Math.round(totalSalesAll / orders.length) : 0;

  // 14-day revenue bucket
  const buckets = new Map<string, { revenue: number; orders: number }>();
  for (let i = 0; i < 14; i++) {
    const d = new Date(fourteenDaysAgo.getTime() + i * 86400000);
    buckets.set(d.toISOString().slice(0, 10), { revenue: 0, orders: 0 });
  }
  orders.forEach((o) => {
    const key = o.created_at.slice(0, 10);
    const existing = buckets.get(key);
    if (existing) {
      existing.revenue += Number(o.total);
      existing.orders += 1;
    }
  });

  const productNameMap = new Map(
    (productsRes.data ?? []).map((p) => [p.id, p.name])
  );

  return {
    todaySales,
    monthSales,
    totalOrders: (ordersRes.data ?? []).length,
    aov,
    newCustomers: (profilesRes.data ?? []).length,
    chartData: Array.from(buckets.entries()).map(([date, val]) => ({
      date: date.slice(5),
      revenue: Math.round(val.revenue),
      orders: val.orders,
    })),
    lowStockVariants: (lowStockRes.data ?? []).map((v) => ({
      id: v.id,
      sku: v.sku,
      size: v.size,
      color: v.color,
      stock: v.stock,
      productName: productNameMap.get(v.product_id) ?? "Product",
    })),
    recentOrders: (ordersRes.data ?? []).slice(0, 8).map((o) => {
      const contact = (o.contact ?? {}) as { full_name?: string };
      return {
        id: o.id,
        orderNo: o.order_no,
        customerName: contact.full_name ?? "Guest",
        total: Number(o.total),
        status: o.status,
        createdAt: o.created_at,
      };
    }),
  };
}

export async function getAdminOrdersData(params: {
  page?: number;
  pageSize?: number;
  status?: string;
  search?: string;
}) {
  await requireStaff("/admin/orders");
  const page = Math.max(1, params.page ?? 1);
  const pageSize = params.pageSize ?? 20;

  if (!hasAdminDb()) {
    return { rows: [], totalCount: 0, page, pageSize, variants: [] };
  }

  const admin = createAdminClient();
  let query = admin
    .from("orders")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false });

  if (params.status && params.status !== "all") {
    query = query.eq("status", params.status as never);
  }
  if (params.search?.trim()) {
    query = query.ilike("order_no", `%${params.search.trim()}%`);
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const [{ data: orders, count }, { data: shipments }, { data: variants }, { data: products }] =
    await Promise.all([
      query.range(from, to),
      admin.from("shipments").select("*").order("created_at", { ascending: false }),
      admin.from("product_variants").select("id, product_id, size, color, sku, stock").gt("stock", 0).limit(100),
      admin.from("products").select("id, name, price").eq("status", "published"),
    ]);

  const shipmentMap = new Map<string, NonNullable<typeof shipments>[number]>();
  (shipments ?? []).forEach((s) => {
    if (!shipmentMap.has(s.order_id)) shipmentMap.set(s.order_id, s);
  });

  const productMap = new Map((products ?? []).map((p) => [p.id, p]));

  return {
    page,
    pageSize,
    totalCount: count ?? 0,
    rows: (orders ?? []).map((order) => {
      const contact = (order.contact ?? {}) as {
        full_name?: string;
        phone?: string;
        email?: string;
      };
      const address = (order.address ?? {}) as {
        district?: string;
        thana?: string;
        line?: string;
      };
      const shipment = shipmentMap.get(order.id);
      const raw = (shipment?.raw ?? {}) as { courier_name?: string };
      return {
        id: order.id,
        orderNo: order.order_no,
        customerName: contact.full_name ?? "Guest",
        customerPhone: contact.phone ?? "—",
        customerEmail: contact.email ?? "",
        district: address.district ?? "—",
        addressLine: `${address.line ?? ""}, ${address.thana ?? ""}, ${address.district ?? ""}`,
        total: Number(order.total),
        status: order.status,
        paymentStatus: order.payment_status,
        createdAt: order.created_at,
        provider: shipment?.provider ?? null,
        consignmentId: shipment?.consignment_id ?? null,
        trackingCode: shipment?.tracking_code ?? null,
        shipmentStatus: shipment?.status ?? null,
        courierName: raw.courier_name ?? shipment?.provider ?? null,
      };
    }),
    variants: (variants ?? []).map((v) => {
      const p = productMap.get(v.product_id);
      return {
        id: v.id,
        label: `${p?.name ?? "Item"} (${v.color} / ${v.size}) — ৳${p?.price ?? 0} [${v.stock} left]`,
      };
    }),
  };
}

export async function getAdminProductsData() {
  await requireStaff("/admin/products");
  if (!hasAdminDb()) return { products: [], categories: [] };

  const admin = createAdminClient();
  const [productsRes, categoriesRes, imagesRes, variantsRes] = await Promise.all([
    admin.from("products").select("*").order("created_at", { ascending: false }),
    admin.from("categories").select("*").order("sort_order", { ascending: true }),
    admin.from("product_images").select("*").order("sort_order", { ascending: true }),
    admin.from("product_variants").select("*"),
  ]);

  const catMap = new Map((categoriesRes.data ?? []).map((c) => [c.id, c.name]));

  return {
    categories: categoriesRes.data ?? [],
    products: (productsRes.data ?? []).map((p) => ({
      ...p,
      price: Number(p.price),
      compare_price: p.compare_price !== null ? Number(p.compare_price) : null,
      categoryName: p.category_id ? catMap.get(p.category_id) ?? "—" : "—",
      images: (imagesRes.data ?? []).filter((i) => i.product_id === p.id),
      variants: (variantsRes.data ?? [])
        .filter((v) => v.product_id === p.id)
        .map((v) => ({
          ...v,
          price_override:
            v.price_override !== null ? Number(v.price_override) : null,
        })),
    })),
  };
}

export async function getAdminInventoryData() {
  await requireStaff("/admin/inventory");
  if (!hasAdminDb()) return { variants: [], movements: [] };

  const admin = createAdminClient();
  const [variantsRes, productsRes, movementsRes] = await Promise.all([
    admin.from("product_variants").select("*").order("stock", { ascending: true }),
    admin.from("products").select("id, name, slug"),
    admin
      .from("inventory_movements")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(40),
  ]);

  const productMap = new Map((productsRes.data ?? []).map((p) => [p.id, p]));
  const variantMap = new Map((variantsRes.data ?? []).map((v) => [v.id, v]));

  return {
    variants: (variantsRes.data ?? []).map((v) => ({
      ...v,
      productName: productMap.get(v.product_id)?.name ?? "Product",
    })),
    movements: (movementsRes.data ?? []).map((m) => {
      const v = variantMap.get(m.variant_id);
      const p = v ? productMap.get(v.product_id) : undefined;
      return {
        ...m,
        sku: v?.sku ?? "—",
        productName: p?.name ?? "Item",
      };
    }),
  };
}

export async function getAdminCategoriesData() {
  await requireStaff("/admin/categories");
  if (!hasAdminDb()) return [];
  const admin = createAdminClient();
  const { data } = await admin
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true });
  return data ?? [];
}

export async function getAdminCustomersData() {
  await requireStaff("/admin/customers");
  if (!hasAdminDb()) return [];
  const admin = createAdminClient();
  const [profilesRes, ordersRes] = await Promise.all([
    admin
      .from("profiles")
      .select("*")
      .eq("role", "customer")
      .order("created_at", { ascending: false }),
    admin.from("orders").select("user_id, total, status"),
  ]);

  const statsMap = new Map<string, { count: number; spent: number }>();
  (ordersRes.data ?? []).forEach((o) => {
    if (!o.user_id || o.status === "cancelled") return;
    const prev = statsMap.get(o.user_id) ?? { count: 0, spent: 0 };
    prev.count += 1;
    prev.spent += Number(o.total);
    statsMap.set(o.user_id, prev);
  });

  return (profilesRes.data ?? []).map((p) => {
    const stat = statsMap.get(p.user_id) ?? { count: 0, spent: 0 };
    return {
      ...p,
      ordersCount: stat.count,
      totalSpent: stat.spent,
    };
  });
}

export async function getAdminReviewsData() {
  await requireStaff("/admin/reviews");
  if (!hasAdminDb()) return [];
  const admin = createAdminClient();
  const [reviewsRes, productsRes] = await Promise.all([
    admin.from("reviews").select("*").order("created_at", { ascending: false }),
    admin.from("products").select("id, name"),
  ]);
  const productMap = new Map((productsRes.data ?? []).map((p) => [p.id, p.name]));

  return (reviewsRes.data ?? []).map((r) => ({
    ...r,
    productName: productMap.get(r.product_id) ?? "Product",
  }));
}

export async function getAdminReturnsData() {
  await requireStaff("/admin/returns");
  if (!hasAdminDb()) return [];
  const admin = createAdminClient();
  const [returnsRes, itemsRes] = await Promise.all([
    admin
      .from("return_requests")
      .select("*")
      .order("created_at", { ascending: false }),
    admin.from("order_items").select("id, name, size, color, unit_price, order_id"),
  ]);
  const itemMap = new Map((itemsRes.data ?? []).map((i) => [i.id, i]));

  return (returnsRes.data ?? []).map((ret) => {
    const item = itemMap.get(ret.order_item_id);
    return {
      ...ret,
      itemName: item
        ? `${item.name} (${item.color} / ${item.size})`
        : "Order Item",
      unitPrice: item ? Number(item.unit_price) : 0,
    };
  });
}

export async function getAdminMessagesData() {
  await requireStaff("/admin/messages");
  if (!hasAdminDb()) return [];
  const admin = createAdminClient();
  const { data } = await admin
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false });
  return data ?? [];
}

export async function getAdminCouponsData() {
  await requireAdmin("/admin/coupons");
  if (!hasAdminDb()) return [];
  const admin = createAdminClient();
  const { data } = await admin
    .from("coupons")
    .select("*")
    .order("created_at", { ascending: false });
  return (data ?? []).map((c) => ({
    ...c,
    value: Number(c.value),
    min_total: Number(c.min_total),
  }));
}

export async function getAdminContentData() {
  await requireAdmin("/admin/content");
  if (!hasAdminDb()) return [];
  const admin = createAdminClient();
  const { data } = await admin.from("site_content").select("*").order("key");
  return data ?? [];
}

export async function getAdminBlogData() {
  await requireAdmin("/admin/blog");
  if (!hasAdminDb()) return [];
  const admin = createAdminClient();
  const { data } = await admin
    .from("blog_posts")
    .select("*")
    .order("created_at", { ascending: false });
  return data ?? [];
}

export async function getAdminSubscribersData() {
  await requireAdmin("/admin/subscribers");
  if (!hasAdminDb()) return [];
  const admin = createAdminClient();
  const { data } = await admin
    .from("newsletter_subscribers")
    .select("*")
    .order("created_at", { ascending: false });
  return data ?? [];
}

export async function getAdminReportsData(days = 30) {
  await requireAdmin("/admin/reports");
  if (!hasAdminDb()) {
    return {
      totalRevenue: 0,
      totalDiscount: 0,
      orderCount: 0,
      bestSellers: [] as { name: string; qty: number; revenue: number }[],
      categoryRevenue: [] as { category: string; revenue: number }[],
    };
  }

  const admin = createAdminClient();
  const since = new Date(Date.now() - days * 86400000).toISOString();

  const [ordersRes, orderItemsRes, variantsRes, productsRes, categoriesRes] =
    await Promise.all([
      admin
        .from("orders")
        .select("id, total, discount, status, created_at")
        .gte("created_at", since)
        .neq("status", "cancelled"),
      admin.from("order_items").select("order_id, variant_id, name, unit_price, qty"),
      admin.from("product_variants").select("id, product_id"),
      admin.from("products").select("id, category_id"),
      admin.from("categories").select("id, name"),
    ]);

  const validOrderIds = new Set((ordersRes.data ?? []).map((o) => o.id));
  const totalRevenue = (ordersRes.data ?? []).reduce(
    (sum, o) => sum + Number(o.total),
    0
  );
  const totalDiscount = (ordersRes.data ?? []).reduce(
    (sum, o) => sum + Number(o.discount),
    0
  );

  const variantProduct = new Map(
    (variantsRes.data ?? []).map((v) => [v.id, v.product_id])
  );
  const productCategory = new Map(
    (productsRes.data ?? []).map((p) => [p.id, p.category_id])
  );
  const categoryName = new Map(
    (categoriesRes.data ?? []).map((c) => [c.id, c.name])
  );

  const bestMap = new Map<string, { qty: number; revenue: number }>();
  const catMap = new Map<string, number>();

  (orderItemsRes.data ?? []).forEach((item) => {
    if (!validOrderIds.has(item.order_id)) return;
    const rev = Number(item.unit_price) * item.qty;

    const prevBest = bestMap.get(item.name) ?? { qty: 0, revenue: 0 };
    prevBest.qty += item.qty;
    prevBest.revenue += rev;
    bestMap.set(item.name, prevBest);

    const prodId = item.variant_id ? variantProduct.get(item.variant_id) : null;
    const catId = prodId ? productCategory.get(prodId) : null;
    const catLabel = (catId ? categoryName.get(catId) : null) ?? "Other";
    catMap.set(catLabel, (catMap.get(catLabel) ?? 0) + rev);
  });

  return {
    totalRevenue,
    totalDiscount,
    orderCount: (ordersRes.data ?? []).length,
    bestSellers: Array.from(bestMap.entries())
      .map(([name, val]) => ({ name, ...val }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 8),
    categoryRevenue: Array.from(catMap.entries()).map(([category, revenue]) => ({
      category,
      revenue: Math.round(revenue),
    })),
  };
}

export async function getAdminSettingsData() {
  await requireAdmin("/admin/settings");
  if (!hasAdminDb()) return { settings: [], zones: [] };
  const admin = createAdminClient();
  const [settingsRes, zonesRes] = await Promise.all([
    admin.from("settings").select("*").order("key"),
    admin.from("shipping_zones").select("*").order("fee", { ascending: true }),
  ]);
  return {
    settings: settingsRes.data ?? [],
    zones: (zonesRes.data ?? []).map((z) => ({ ...z, fee: Number(z.fee) })),
  };
}

export async function getAdminStaffData() {
  await requireAdmin("/admin/staff");
  if (!hasAdminDb()) return { profiles: [], auditLogs: [] };
  const admin = createAdminClient();
  const [profilesRes, logsRes] = await Promise.all([
    admin
      .from("profiles")
      .select("*")
      .order("role", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(100),
    admin
      .from("audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(40),
  ]);
  return {
    profiles: profilesRes.data ?? [],
    auditLogs: logsRes.data ?? [],
  };
}
