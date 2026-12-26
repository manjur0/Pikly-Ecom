import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database, UserRole } from "@/types/database";
import {
  ADMIN_ONLY_PREFIXES,
  AUTH_ROUTES,
  getSafeRedirectPath,
  matchesPrefix,
} from "@/lib/auth/redirects";
import { getSupabasePublicEnvOrNull } from "./env";

function redirectWithCookies(
  target: URL,
  sourceResponse: NextResponse
): NextResponse {
  const redirectResponse = NextResponse.redirect(target);
  sourceResponse.cookies.getAll().forEach((cookie) => {
    redirectResponse.cookies.set(cookie);
  });
  return redirectResponse;
}

export async function updateSessionAndGuard(request: NextRequest) {
  let response = NextResponse.next({ request });
  const pathname = request.nextUrl.pathname;
  const isAccountRoute = matchesPrefix(pathname, "/account");
  const isAdminRoute = matchesPrefix(pathname, "/admin");
  const isAdminOnlyRoute = ADMIN_ONLY_PREFIXES.some((prefix) =>
    matchesPrefix(pathname, prefix)
  );
  const isAuthRoute = AUTH_ROUTES.some((route) =>
    matchesPrefix(pathname, route)
  );

  const env = getSupabasePublicEnvOrNull();
  if (!env) {
    if (isAccountRoute || isAdminRoute) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("error", "supabase_unconfigured");
      return NextResponse.redirect(loginUrl);
    }
    return response;
  }

  const supabase = createServerClient<Database>(env.url, env.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Unauthenticated guests cannot enter /account or /admin
  if (!user) {
    if (isAccountRoute || isAdminRoute) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set(
        "next",
        `${pathname}${request.nextUrl.search}`
      );
      return redirectWithCookies(loginUrl, response);
    }
    return response;
  }

  let role: UserRole = "customer";
  let isBlocked = false;

  if (isAccountRoute || isAdminRoute || isAuthRoute) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, is_blocked")
      .eq("user_id", user.id)
      .maybeSingle();

    if (profile) {
      role = profile.role;
      isBlocked = profile.is_blocked;
    }
  }

  if (isBlocked && (isAccountRoute || isAdminRoute)) {
    const blockedUrl = new URL("/login", request.url);
    blockedUrl.searchParams.set("error", "account_blocked");
    return redirectWithCookies(blockedUrl, response);
  }

  if (isAdminRoute) {
    if (role !== "staff" && role !== "admin") {
      return redirectWithCookies(new URL("/", request.url), response);
    }
    if (isAdminOnlyRoute && role !== "admin") {
      return redirectWithCookies(new URL("/admin", request.url), response);
    }
  }

  const hasAuthError = request.nextUrl.searchParams.has("error");
  if (isAuthRoute && !isBlocked && !hasAuthError) {
    const fallback = role === "staff" || role === "admin" ? "/admin" : "/account";
    const nextPath = getSafeRedirectPath(
      request.nextUrl.searchParams.get("next"),
      fallback
    );
    return redirectWithCookies(new URL(nextPath, request.url), response);
  }

  return response;
}
