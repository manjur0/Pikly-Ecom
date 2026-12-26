import { z } from "zod";

export const adminProductVariantSchema = z.object({
  id: z.string().uuid().optional(),
  size: z.string().trim().min(1).max(20),
  color: z.string().trim().min(1).max(40),
  sku: z.string().trim().min(2).max(60),
  priceOverride: z.number().min(0).nullable().optional(),
  stock: z.number().int().min(0),
});

export const adminProductSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, "Product name is required.").max(140),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required.")
    .regex(/^[a-z0-9-]+$/, "Slug can only use lowercase letters, numbers, and hyphens."),
  categoryId: z.string().uuid().nullable().optional(),
  description: z.string().trim().max(10000).optional().or(z.literal("")),
  material: z.string().trim().max(300).optional().or(z.literal("")),
  care: z.string().trim().max(300).optional().or(z.literal("")),
  warranty: z.string().trim().max(300).optional().or(z.literal("")),
  price: z.number().min(0, "Price must be >= 0."),
  comparePrice: z.number().min(0).nullable().optional(),
  badge: z.string().trim().max(40).optional().or(z.literal("")),
  status: z.enum(["draft", "published", "archived"]),
  images: z
    .array(
      z.object({
        path: z.string().trim().min(1),
        alt: z.string().trim().optional().or(z.literal("")),
        color: z.string().trim().optional().or(z.literal("")),
      })
    )
    .default([]),
  variants: z.array(adminProductVariantSchema).min(1, "Add at least one variant."),
});

export const adminCategorySchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .regex(/^[a-z0-9-]+$/),
  image: z.string().trim().optional().or(z.literal("")),
  sortOrder: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const inventoryAdjustSchema = z.object({
  variantId: z.string().uuid(),
  change: z.number().int().refine((v) => v !== 0, "Adjustment cannot be zero."),
  reason: z.string().trim().min(2).max(160),
});

export const adminCouponSchema = z.object({
  id: z.string().uuid().optional(),
  code: z
    .string()
    .trim()
    .min(2)
    .max(32)
    .transform((v) => v.toUpperCase()),
  type: z.enum(["percentage", "fixed"]),
  value: z.number().positive(),
  minTotal: z.number().min(0).default(0),
  usageLimit: z.number().int().positive().nullable().optional(),
  startsAt: z.string().optional().or(z.literal("")),
  endsAt: z.string().optional().or(z.literal("")),
  isActive: z.boolean().default(true),
});

export const adminBlogSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(3).max(180),
  slug: z
    .string()
    .trim()
    .min(2)
    .regex(/^[a-z0-9-]+$/),
  type: z.string().trim().min(2).max(40),
  cover: z.string().trim().optional().or(z.literal("")),
  excerpt: z.string().trim().max(400).optional().or(z.literal("")),
  bodyHtml: z.string().trim().min(10, "Article body is required."),
  readMinutes: z.number().int().min(1).max(60).default(3),
  status: z.enum(["draft", "published"]),
});

export const adminShippingZoneSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(80),
  districtsText: z.string().trim().min(2),
  fee: z.number().min(0),
  isActive: z.boolean().default(true),
});

export const adminBookCourierSchema = z.object({
  orderId: z.string().uuid(),
  provider: z.enum(["steadfast", "pathao", "manual"]),
  courierName: z.string().trim().optional().or(z.literal("")),
  trackingCode: z.string().trim().optional().or(z.literal("")),
  deliveryFee: z.number().min(0).default(0),
  recipientCityId: z.number().int().optional(),
  recipientZoneId: z.number().int().optional(),
  recipientAreaId: z.number().int().optional(),
  note: z.string().trim().max(240).optional().or(z.literal("")),
});

export const adminManualOrderSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  phone: z.string().trim().min(8).max(20),
  district: z.string().trim().min(2),
  thana: z.string().trim().min(2),
  streetLine: z.string().trim().min(4),
  variantId: z.string().uuid(),
  qty: z.number().int().min(1).max(20),
  couponCode: z.string().trim().optional().or(z.literal("")),
});

export const adminRefundNoteSchema = z.object({
  orderId: z.string().uuid(),
  note: z.string().trim().min(3).max(400),
});
