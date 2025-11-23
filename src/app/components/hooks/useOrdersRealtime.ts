// components/hooks/useOrdersRealtime.ts
"use client";

import { useEffect, useRef } from "react";
import { supabase } from "@/app/lib/supabaseClient";

/**
 * useOrdersRealtime - simplified, robust version that avoids passing lifecycle
 * callbacks to subscribe() (fixes "callback is not a function" runtime error).
 *
 * Props:
 *  - onInsert/onUpdate/onDelete(row): row from payload
 *  - resync(): optional function called when we suspect we reconnected (or on focus/online)
 *  - enabled: toggle subscription
 */
export function useOrdersRealtime({
  onInsert,
  onUpdate,
  onDelete,
  resync,
  enabled = true,
}: {
  onInsert?: (row: any) => void;
  onUpdate?: (row: any) => void;
  onDelete?: (row: any) => void;
  resync?: () => void;
  enabled?: boolean;
}) {
  const channelRef = useRef<any | null>(null);
  const retryTimerRef = useRef<number | null>(null);
  const retryAttemptRef = useRef(0);
  const lastResyncRef = useRef(0);

  useEffect(() => {
    if (!enabled) return;

    let mounted = true;

    const extractRows = (payload: any) => {
      const newRow =
        payload?.new ??
        payload?.record ??
        payload?.payload?.new ??
        payload?.payload?.record;
      const oldRow =
        payload?.old ??
        payload?.previous ??
        payload?.payload?.old ??
        payload?.payload?.previous;
      const type = payload?.eventType ?? payload?.type ?? payload?.event ?? payload?.action;
      return { newRow, oldRow, type };
    };

    const handlePayload = (payload: any) => {
      if (!mounted) return;
      const { newRow, oldRow, type } = extractRows(payload);
      const t = String(type ?? "").toUpperCase();
      if (t.includes("INSERT")) {
        if (onInsert && newRow) onInsert(newRow);
        return;
      }
      if (t.includes("UPDATE")) {
        if (onUpdate && newRow) onUpdate(newRow);
        return;
      }
      if (t.includes("DELETE")) {
        if (onDelete && oldRow) onDelete(oldRow);
        return;
      }
    };

    const scheduleReconnect = () => {
      if (!mounted) return;
      retryAttemptRef.current = Math.min(12, (retryAttemptRef.current || 0) + 1);
      const base = Math.pow(2, retryAttemptRef.current);
      const jitter = Math.floor(Math.random() * 1000);
      const delay = Math.min(30000, 500 * base) + jitter; // cap 30s
      if (retryTimerRef.current) {
        try {
          window.clearTimeout(retryTimerRef.current);
        } catch (e) {}
        retryTimerRef.current = null;
      }
      retryTimerRef.current = window.setTimeout(() => {
        if (!mounted) return;
        createChannel();
      }, delay);
    };

    const createChannel = () => {
      // teardown any existing channel (best-effort)
      try {
        if (channelRef.current) {
          if (typeof (supabase as any).removeChannel === "function") {
            // fire-and-forget removal
            (async () => {
              try {
                await (supabase as any).removeChannel(channelRef.current);
              } catch (e) {}
            })();
          } else if (typeof channelRef.current.unsubscribe === "function") {
            try {
              const maybe = channelRef.current.unsubscribe();
              if (maybe && typeof maybe.then === "function") maybe.catch(() => {});
            } catch (e) {}
          }
        }
      } catch (e) {}

      const chan = supabase.channel("public:orders");

      // payload handler only (no lifecycle object passed to subscribe)
      chan.on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders" },
        (payload: any) => {
          try {
            handlePayload(payload);
          } catch (e) {
            console.error("handlePayload error", e);
          }
        }
      );

      // subscribe without passing lifecycle callbacks (some runtimes error if you pass an object)
      try {
        chan.subscribe();
      } catch (err) {
        console.error("chan.subscribe() threw:", err);
        // schedule reconnect/backoff
        scheduleReconnect();
      }

      channelRef.current = chan;
    };

    // resync helper (debounced to avoid spamming)
    const tryResync = () => {
      if (!resync) return;
      const now = Date.now();
      const MIN_RESYNC_MS = 2000;
      if (now - lastResyncRef.current > MIN_RESYNC_MS) {
        lastResyncRef.current = now;
        try {
          resync();
        } catch (err) {
          console.warn("resync failed:", err);
        }
      }
    };

    // create initial subscription
    createChannel();

    // listen to browser events to detect reconnection-like moments and trigger a resync
    const onOnline = () => {
      retryAttemptRef.current = 0;
      tryResync();
      // recreate channel to ensure subscription health
      createChannel();
    };
    const onFocus = () => {
      tryResync();
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") tryResync();
    };

    window.addEventListener("online", onOnline);
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      mounted = false;

      // clear retry timer
      if (retryTimerRef.current) {
        try {
          window.clearTimeout(retryTimerRef.current);
        } catch (e) {}
        retryTimerRef.current = null;
      }

      // remove listeners
      try {
        window.removeEventListener("online", onOnline);
        window.removeEventListener("focus", onFocus);
        document.removeEventListener("visibilitychange", onVisibility);
      } catch (e) {}

      // async defensive cleanup of channel
      (async () => {
        try {
          if (channelRef.current) {
            if (typeof (supabase as any).removeChannel === "function") {
              try {
                await (supabase as any).removeChannel(channelRef.current);
              } catch (err) {}
            } else if (typeof channelRef.current.unsubscribe === "function") {
              try {
                const maybe = channelRef.current.unsubscribe();
                if (maybe && typeof maybe.then === "function") maybe.catch(() => {});
              } catch (err) {}
            }
          }
        } catch (e) {}
        channelRef.current = null;
      })();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, onInsert, onUpdate, onDelete, resync]);
}
