"use client";
import { useEffect, useState } from "react";
import { ACTIVITY_SYNC_MS, activeSession, type ActiveSession } from "@/lib/auth/idle-policy";

const ACTIVITY_KEY = "valida-session-activity";

export function IdleSessionMonitor({ initialSession }: { initialSession: ActiveSession }) {
  const [expiring, setExpiring] = useState(false);
  useEffect(() => {
    let stopped = false, leaving = false, pending = false;
    let deadline = Date.now() + Date.parse(initialSession.expires_at) - Date.parse(initialSession.server_time);
    let lastTouch = 0, sessionId = initialSession.session_id;
    let lastInteraction = 0;
    let deadlineTimer: ReturnType<typeof setTimeout>;
    let touchTimer: ReturnType<typeof setTimeout> | undefined;
    const controller = new AbortController();
    function expire() {
      if (stopped || leaving) return;
      leaving = true;
      setExpiring(true);
      // The server rechecks in case another tab extended the same session.
      window.location.replace("/auth/idle");
    }
    async function sync(touch = false) {
      if (stopped || leaving || pending) return;
      pending = true;
      try {
        const response = await fetch("/api/auth/session", {
          method: touch ? "POST" : "GET", credentials: "same-origin",
          cache: "no-store", signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10_000)]),
        });
        if (response.status === 401) { expire(); return; }
        if (!response.ok) throw Error("Session unavailable");
        const state = activeSession(await response.json());
        if (!state) throw Error("Invalid session response");
        if (stopped) return;
        sessionId = state.session_id;
        // Use the server's remaining duration, so a wrong device clock cannot
        // extend the session. RLS and the server guard remain authoritative.
        deadline = Date.now() + Date.parse(state.expires_at) - Date.parse(state.server_time);
        clearTimeout(deadlineTimer);
        if (deadline <= Date.now()) { expire(); return; }
        deadlineTimer = setTimeout(() => void sync(), deadline - Date.now());
        if (touch) {
          lastTouch = Date.now();
          try { localStorage.setItem(ACTIVITY_KEY, JSON.stringify({ session: sessionId, at: lastTouch })); } catch { /* Storage may be disabled. */ }
        }
      } catch {
        if (!stopped && !controller.signal.aborted) {
          if (deadline && Date.now() >= deadline) { expire(); return; }
          clearTimeout(deadlineTimer);
          deadlineTimer = setTimeout(() => void sync(), Math.max(1, Math.min(30_000, deadline - Date.now())));
        }
      } finally { pending = false; }
    }
    function activity(event: Event) {
      if (!event.isTrusted || document.visibilityState !== "visible" || leaving) return;
      lastInteraction = Date.now();
      if (deadline && Date.now() >= deadline) { void sync(); return; }
      if (touchTimer) return;
      const delay = Math.max(0, ACTIVITY_SYNC_MS - (Date.now() - lastTouch));
      if (!delay) { void sync(true); return; }
      // A trailing report is scheduled only after a real interaction. There is
      // no periodic heartbeat that would keep an untouched page logged in.
      touchTimer = setTimeout(() => {
        touchTimer = undefined;
        // A suspended tab must not report an old interaction as new activity.
        const recent = Date.now() - lastInteraction <= ACTIVITY_SYNC_MS * 2 && document.visibilityState === "visible";
        void sync(recent);
      }, delay);
    }
    function resume() { if (document.visibilityState === "visible") void sync(); }
    function otherTab(event: StorageEvent) {
      if (event.key !== ACTIVITY_KEY || !event.newValue) return;
      try { if (JSON.parse(event.newValue).session === sessionId) void sync(); } catch { /* Ignore unrelated storage values. */ }
    }
    const events = ["pointerdown", "pointermove", "keydown", "scroll", "touchstart"];
    for (const event of events) window.addEventListener(event, activity, { passive: true, capture: true });
    window.addEventListener("focus", resume);
    window.addEventListener("pageshow", resume);
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("storage", otherTab);
    deadlineTimer = setTimeout(() => void sync(), Math.max(1, deadline - Date.now()));
    void sync();
    return () => {
      stopped = true; controller.abort(); clearTimeout(deadlineTimer); clearTimeout(touchTimer);
      for (const event of events) window.removeEventListener(event, activity, true);
      window.removeEventListener("focus", resume); window.removeEventListener("pageshow", resume);
      document.removeEventListener("visibilitychange", resume); window.removeEventListener("storage", otherTab);
    };
  }, [initialSession]);
  return expiring ? <div role="alert" className="fixed inset-0 z-[200] flex items-center justify-center bg-background p-6 text-center text-sm font-semibold">Sesi berakhir. Mengarahkan ke halaman login…</div> : null;
}
