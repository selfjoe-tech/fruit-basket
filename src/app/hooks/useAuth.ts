// hooks/useAuth.tsx
"use client";
import { useEffect, useState, useCallback } from "react";
import { supabaseClient } from "@/app/lib/supabaseClient";
import { getCachedProfile, refreshAndCacheProfile } from "@/app/lib/cacheClient";

export function useAuth() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadFromCache = useCallback(async (accessToken) => {
    // try redis cache via API
    try {
      const cached = await getCachedProfile(accessToken);
      if (cached?.profile) {
        setProfile(cached.profile);
        return true;
      }
    } catch (e) {
      console.warn("cache read failed", e);
    }
    return false;
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const { data } = await supabaseClient.auth.getSession();
      if (!mounted) return;
      setSession(data?.session ?? null);

      if (data?.session?.access_token) {
        const token = data.session.access_token;
        const hit = await loadFromCache(token);
        if (!hit) {
          // fallback: fetch profile directly and then write to cache
          const { data: user } = await supabaseClient.auth.getUser();
          if (user?.id) {
            const { data: profileData } = await supabaseClient
              .from("profiles")
              .select("*")
              .eq("id", user.id)
              .single();

            if (profileData) {
              setProfile(profileData);
              // write to redis (server) for next time
              try { await refreshAndCacheProfile(token); } catch (e) {}
            }
          }
        }
      }
      setLoading(false);
    })();

    const { data: sub } = supabaseClient.auth.onAuthStateChange(async (event, sess) => {
      setSession(sess?.session ?? null);
      if (sess?.session?.access_token) {
        const t = sess.session.access_token;
        // refresh cache
        const cached = await loadFromCache(t);
        if (!cached) {
          try {
            await refreshAndCacheProfile(t);
            const result = await getCachedProfile(t);
            if (result?.profile) setProfile(result.profile);
          } catch (e) {}
        } else {
          const result = await getCachedProfile(t);
          if (result?.profile) setProfile(result.profile);
        }
      } else {
        setProfile(null);
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [loadFromCache]);

  return { session, profile, loading };
}
