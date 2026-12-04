import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { activeSession } from "./idle-policy";

export async function checkIdleSession(db: SupabaseClient, touch = false) {
  const { data, error } = await db.rpc("valida_session_status", { touch_activity: touch });
  if (error) throw Error("Sesi login belum dapat diperiksa. Silakan coba kembali.");
  return activeSession(data);
}
