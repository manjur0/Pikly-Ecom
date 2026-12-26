"use server";

import { headers } from "next/headers";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { getSupabasePublicEnvOrNull } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/public";
import {
  contactMessageSchema,
  newsletterSchema,
  type ContactMessageInput,
  type NewsletterInput,
} from "@/lib/validations/storefront";

export interface StorefrontActionResult {
  error?: string;
  message?: string;
}

async function getClientKey(prefix: string): Promise<string> {
  const hdrs = await headers();
  const forwarded = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  return `${prefix}:${forwarded}`;
}

export async function submitContactMessageAction(
  input: ContactMessageInput
): Promise<StorefrontActionResult> {
  const limit = checkRateLimit(await getClientKey("contact"), {
    maxRequests: 5,
    windowMs: 60_000,
  });
  if (!limit.allowed) {
    return {
      error: `Too many requests. Please try again in ${limit.retryAfterSeconds}s.`,
    };
  }

  const parsed = contactMessageSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Please review the form fields.",
    };
  }

  const env = getSupabasePublicEnvOrNull();
  const supabase = createPublicClient();

  if (!env || !supabase) {
    return {
      message:
        "Message received! (Connect Supabase in .env.local to store messages directly in the database.)",
    };
  }

  const { error } = await supabase.from("contact_messages").insert({
    first_name: parsed.data.firstName,
    last_name: parsed.data.lastName,
    email: parsed.data.email,
    phone: parsed.data.phone || null,
    subject: parsed.data.subject,
    message: parsed.data.message,
  });

  if (error) {
    return {
      error: "We could not send your message right now. Please try again shortly.",
    };
  }

  return {
    message: "Thank you for reaching out. Our team will reply within 24 hours.",
  };
}

export async function subscribeNewsletterAction(
  input: NewsletterInput
): Promise<StorefrontActionResult> {
  const limit = checkRateLimit(await getClientKey("newsletter"), {
    maxRequests: 5,
    windowMs: 60_000,
  });
  if (!limit.allowed) {
    return {
      error: `Too many attempts. Please wait ${limit.retryAfterSeconds}s.`,
    };
  }

  const parsed = newsletterSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Please enter a valid email.",
    };
  }

  const env = getSupabasePublicEnvOrNull();
  const supabase = createPublicClient();

  if (!env || !supabase) {
    return {
      message: "Subscribed to Pikly updates!",
    };
  }

  const { error } = await supabase
    .from("newsletter_subscribers")
    .insert({ email: parsed.data.email.toLowerCase(), status: "active" });

  if (error) {
    if (error.code === "23505") {
      return { message: "You are already subscribed to Pikly updates." };
    }
    return {
      error: "Could not subscribe right now. Please try again.",
    };
  }

  return {
    message: "Welcome to Pikly! You are now subscribed to our newsletter.",
  };
}
