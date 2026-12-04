export const IDLE_TIMEOUT_MS = 2 * 60 * 60 * 1000;
export const ACTIVITY_SYNC_MS = 30 * 1000;
export const IDLE_LOGIN_URL = "/login?status=idle";

export type ActiveSession = {
  active: true;
  expires_at: string;
  session_id: string;
  server_time: string;
};

export function activeSession(value: unknown): ActiveSession | null {
  if (!value || typeof value !== "object") return null;
  const data = value as Record<string, unknown>;
  return data.active === true && typeof data.expires_at === "string" &&
    Number.isFinite(Date.parse(data.expires_at)) && typeof data.server_time === "string" &&
    Number.isFinite(Date.parse(data.server_time)) && typeof data.session_id === "string" &&
    /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(data.session_id)
      ? data as ActiveSession : null;
}
