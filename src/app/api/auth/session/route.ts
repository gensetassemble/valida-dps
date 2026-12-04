import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkIdleSession } from "@/lib/auth/idle-session";
import { isSameOrigin } from "@/lib/http/same-origin";

async function session(touch: boolean) {
  const headers = { "Cache-Control": "private, no-store" };
  try {
    const db = await createClient();
    const { data, error } = await db.auth.getUser();
    if (error || !data.user) return NextResponse.json({ active: false }, { status: 401, headers });
    const state = await checkIdleSession(db, touch);
    return NextResponse.json(state || { active: false }, { status: state ? 200 : 401, headers });
  } catch {
    return NextResponse.json({ error: "Sesi login belum dapat diperiksa." }, { status: 503, headers });
  }
}
export async function GET() { return session(false); }
export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Permintaan tidak diizinkan." }, { status: 403 });
  return session(true);
}
