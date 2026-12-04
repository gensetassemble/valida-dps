import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "@/lib/env/public";
import { assertDatabaseEnvironment } from "@/lib/env/runtime";
import { activeSession } from "@/lib/auth/idle-policy";
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  response.headers.set("Cache-Control", "private, no-store");
  // Logout expires this project's cookies itself; do not refresh a session first.
  if (["/auth/logout", "/auth/idle"].includes(request.nextUrl.pathname)) return response;
  const config = getSupabaseConfig();
  if (!config) return response;
  assertDatabaseEnvironment(config.url);
  const supabase = createServerClient(config.url, config.key, {
    cookieOptions: {
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(values) {
        values.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        values.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        response.headers.set("Cache-Control", "private, no-store");
      },
    },
  });
  const { data } = await supabase.auth.getClaims();
  const path = request.nextUrl.pathname;
  const authFlow = path.startsWith("/auth/") || ["/login", "/mfa", "/reset-password", "/update-password", "/initial-password"].includes(path);
  if (data?.claims?.sub && !authFlow) {
    // Checks do not count as activity: background API calls, prefetches and JWT
    // refreshes must not silently extend the two-hour idle deadline.
    const { data: state, error } = await supabase.rpc("valida_session_status", { touch_activity: false });
    if (error) return NextResponse.json({ error: "Sesi login belum dapat diperiksa." }, { status: 503, headers: { "Cache-Control": "private, no-store" } });
    if (!activeSession(state)) {
      if (path.startsWith("/api/")) return NextResponse.json({ error: "Sesi berakhir. Silakan login kembali." }, { status: 401, headers: { "Cache-Control": "private, no-store" } });
      return NextResponse.redirect(new URL("/auth/idle", request.url), request.method === "POST" ? 303 : 307);
    }
  }
  return response;
}
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/sertifikat-klien/:path*",
    "/kompetensi-personil/:path*",
    "/kalibrasi-alat/:path*",
    "/peristiwa-kalibrasi/:path*",
    "/pipeline-perpanjangan/:path*",
    "/impor-data/:path*",
    "/api/imports/:path*",
    "/api/operations/:path*",
    "/api/documents",
    "/api/competency-check",
    "/master-data/:path*",
    "/pelanggan/:path*",
    "/pengaturan/:path*",
    "/profil",
    "/audit",
    "/login",
    "/mfa",
    "/notifikasi/:path*",
    "/panduan/:path*",
    "/api/workflows/:path*",
    "/reset-password",
    "/update-password",
    "/initial-password",
    "/auth/:path*",
    "/api/microsoft/:path*",
    "/api/master-data/:path*",
    "/api/bulk-users/:path*",
  ],
};
