export const AUTH_ROUTES = ["/login", "/register", "/forgot-password"] as const;

export const ADMIN_ONLY_PREFIXES = [
  "/admin/coupons",
  "/admin/content",
  "/admin/blog",
  "/admin/subscribers",
  "/admin/reports",
  "/admin/settings",
  "/admin/staff",
] as const;

export function matchesPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export function getSafeRedirectPath(
  candidate: string | null | undefined,
  fallback = "/account"
): string {
  if (!candidate || !candidate.startsWith("/") || candidate.startsWith("//")) {
    return fallback;
  }
  return candidate;
}
