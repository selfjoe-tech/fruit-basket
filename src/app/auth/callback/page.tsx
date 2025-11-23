// app/auth/callback/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/app/lib/supabaseClient"; // your configured supabase client

export default function AuthCallbackPage() {
  const router = useRouter();
  const [status, setStatus] = useState<"processing" | "error" | "done">("processing");

  useEffect(() => {
    async function handleCallback() {
      try {
        // 1) Preferred: use helper if available (guarded so TS doesn't break)
        // @ts-ignore
        if (typeof supabase?.auth?.getSessionFromUrl === "function") {
          // @ts-ignore
          const { data, error } = await supabase.auth.getSessionFromUrl({ storeSession: true });
          if (error) throw error;
          if (data?.session?.access_token) {
            // call server to cache profile
            await fetch("/api/cache-profile", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ access_token: data.session.access_token }),
            }).catch(() => {});
            setStatus("done");
            router.replace("/dashboard");
            return;
          }
          // otherwise fall back to manual parsing below
        }

        // 2) Fallback: parse tokens from hash or query
        const hash = window.location.hash?.replace(/^#/, "") || "";
        const search = window.location.search?.replace(/^\?/, "") || "";
        const combined = [hash, search].filter(Boolean).join("&");
        const params = new URLSearchParams(combined);

        const access_token = params.get("access_token");
        const refresh_token = params.get("refresh_token");

        if (access_token) {
          // set session manually
          const { error: setErr } = await supabase.auth.setSession({
            access_token,
            refresh_token: refresh_token ?? undefined,
          });

          if (setErr) throw setErr;

          // server: cache profile (fire & forget but await so errors surface)
          await fetch("/api/cache-profile", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ access_token }),
          }).catch(() => {});

          // clean the url (remove tokens)
          try {
            const clean = `${window.location.origin}/auth/callback`;
            window.history.replaceState({}, document.title, clean);
          } catch {}

          setStatus("done");
          router.replace("/");
          return;
        }

        throw new Error("No tokens found in callback URL");
      } catch (err: any) {
        console.error("Auth callback error:", err);
        setStatus("error");
        // redirect to login with friendly code
        router.replace("/login?error=Callback");
      }
    }

    handleCallback();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (status === "processing") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Processing sign-in…</div>
      </div>
    );
  }
  if (status === "error") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Error processing sign-in. Redirecting…</div>
      </div>
    );
  }
  return null;
}
