import { z } from "zod";
import { BD_DISTRICTS } from "@/lib/validations/commerce";

export const addressSchema = z.object({
  id: z.string().uuid().optional(),
  name: z
    .string()
    .trim()
    .min(2, "Recipient name must be at least 2 characters.")
    .max(80),
  phone: z
    .string()
    .trim()
    .regex(
      /^(?:\+?88)?01[3-9]\d{8}$/,
      "Enter a valid Bangladesh phone number (e.g. 017XXXXXXXX)."
    ),
  district: z
    .string()
    .trim()
    .refine(
      (val) => (BD_DISTRICTS as readonly string[]).includes(val) || val.length >= 2,
      "Please select a district."
    ),
  thana: z.string().trim().min(2, "Area / thana is required.").max(80),
  line: z
    .string()
    .trim()
    .min(5, "House, road, and block details are required.")
    .max(240),
  isDefault: z.boolean().default(false),
});

export const profileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(80),
  phone: z
    .string()
    .trim()
    .regex(
      /^(?:\+?88)?01[3-9]\d{8}$/,
      "Enter a valid Bangladesh phone number (e.g. 017XXXXXXXX)."
    )
    .optional()
    .or(z.literal("")),
  avatarUrl: z.string().trim().max(500).optional().or(z.literal("")),
  newsletterSubscribed: z.boolean(),
});

export const reviewSchema = z.object({
  productId: z.string().uuid("Invalid product."),
  orderItemId: z.string().uuid("Invalid order item."),
  rating: z.number().int().min(1, "Select 1 to 5 stars.").max(5),
  body: z
    .string()
    .trim()
    .min(10, "Review must be at least 10 characters.")
    .max(1000, "Review is too long."),
  images: z.array(z.string().trim()).max(4).default([]),
});

export const returnRequestSchema = z.object({
  orderItemId: z.string().uuid("Invalid order item."),
  reason: z
    .string()
    .trim()
    .min(10, "Please explain the return reason (at least 10 characters).")
    .max(1000),
  images: z.array(z.string().trim()).max(4).default([]),
});

export const changePasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .regex(/[A-Za-z]/, "Password must include at least one letter.")
      .regex(/[0-9]/, "Password must include at least one number."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const deleteAccountRequestSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(5, "Please provide a brief reason.")
    .max(500),
});

export type AddressInput = z.infer<typeof addressSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type ReviewInput = z.infer<typeof reviewSchema>;
export type ReturnRequestInput = z.infer<typeof returnRequestSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type DeleteAccountRequestInput = z.infer<typeof deleteAccountRequestSchema>;
