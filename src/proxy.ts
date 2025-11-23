// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { createClient } from "@supabase/supabase-js";

const SECRET = new TextEncoder().encode(process.env.JWT_SECRET as string);

// server supabase client (service role)
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL as string,
  process.env.SUPABASE_SERVICE_ROLE_KEY as string
);

export async function proxy(req: NextRequest) {
  const url = req.nextUrl.clone();
  const pathname = req.nextUrl.pathname;

  // PUBLIC routes — keep these explicitly allowed.
  // IMPORTANT: do NOT include `"/"` here (that would allow everything).
  if (
    pathname.startsWith("/admin-login") ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/static") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/profile") ||
    pathname.startsWith("/sign-up") ||
    pathname.startsWith("/welcome") ||
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/product") ||
    pathname.startsWith("/shop") ||
    pathname.startsWith("/favicon.ico")
  ) {
    return NextResponse.next();
  }

  // Only protect /admin/* routes — cookie check runs for all other routes matched by matcher
  const token = req.cookies.get("session")?.value;
  if (!token) {
    url.pathname = "/admin-login";
    return NextResponse.redirect(url);
  }

  try {
    // verify token signature & expiry
    const { payload } = await jwtVerify(token, SECRET);
    const sid = payload.sid as string | undefined;
    if (!sid) {
      throw new Error("no sid in token");
    }

    // Look up session in admin_auth schema (you requested keeping schema())
    const { data: sessionRow, error: sessErr } = await supabaseAdmin
      .schema("admin_auth")
      .from("sessions")
      .select("id, user_id, expires_at, revoked")
      .eq("id", sid)
      .maybeSingle();

    if (sessErr) {
      console.error("supabase sessions lookup error", sessErr);
      url.pathname = "/admin-login";
      return NextResponse.redirect(url);
    }

    if (!sessionRow) {
      // session not found -> redirect
      url.pathname = "/admin-login";
      return NextResponse.redirect(url);
    }

    // defensive server-side expiry + revoked check
    const expiresAt = new Date(sessionRow.expires_at).getTime();
    if (sessionRow.revoked || expiresAt <= Date.now()) {
      url.pathname = "/admin-login";
      return NextResponse.redirect(url);
    }

    // session looks valid -> allow
    return NextResponse.next();
  } catch (err) {
    // token invalid/expired or other error -> redirect to login
    console.warn("middleware auth error:", err);
    url.pathname = "/admin-login";
    return NextResponse.redirect(url);
  }
}

/**
 * Protect everything under /admin
 * - '/admin/:path*' covers /admin and all subpaths (e.g. /admin/employees, /admin/products/[id], etc.)
 * - keep other matchers if you still need them, but this single pattern is sufficient for all /admin routes.
 */
export const config = {
  matcher: ["/admin/:path*"],
};
