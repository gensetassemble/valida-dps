import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkIdleSession } from "@/lib/auth/idle-session";
import { signOutCurrentDevice } from "@/lib/auth/logout";
import { IDLE_LOGIN_URL } from "@/lib/auth/idle-policy";
import { isSameOrigin } from "@/lib/http/same-origin";

export async function GET(request: NextRequest) {
  if (!isSameOrigin(request, true)) return new NextResponse(null, { status: 403 });
  const headers = { "Cache-Control": "private, no-store" };
  try {
    const db = await createClient();
    const { data, error } = await db.auth.getUser();
    // Another tab may have extended this same session after its timer was set.
    if (!error && data.user && await checkIdleSession(db))
      return NextResponse.redirect(new URL("/dashboard", request.url), { status: 303, headers });
  } catch {
    return new NextResponse("Sesi belum dapat diperiksa. Muat ulang untuk mencoba kembali.", { status: 503, headers });
  }
  await signOutCurrentDevice();
  return NextResponse.redirect(new URL(IDLE_LOGIN_URL, request.url), { status: 303, headers });
}
