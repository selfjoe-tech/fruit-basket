// components/LoginGoogleButton.jsx
"use client";

import React, { useState, useCallback } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { FcGoogle } from "react-icons/fc";

/**
 * Fast connectivity check:
 * - Uses navigator.onLine as a quick hint
 * - Performs a short fetch to a small endpoint (generate_204) with timeout
 * - Returns true if network looks usable
 */
async function connectivityProbe(timeoutMs = 2500) {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return false;
  }

  // Abortable fetch so we can time out quickly
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);

  try {
    // Use an endpoint that returns 204 (tiny), cross-origin but commonly allowed:
    // https://www.gstatic.com/generate_204
    // We set mode:'no-cors' to avoid CORS issues — success means request didn't throw.
    await fetch("https://www.gstatic.com/generate_204", {
      method: "GET",
      cache: "no-store",
      mode: "no-cors",
      signal: controller.signal,
    });
    clearTimeout(id);
    // If fetch did not throw, assume network is OK
    return true;
  } catch (err) {
    clearTimeout(id);
    return false;
  }
}

/**
 * LoginGoogleButton
 * - Performs connectivity probe before calling signIn
 * - On probe failure shows helpful message and a Retry button
 * - Uses signIn(..., { redirect: false }) and handles possible responses
 */
export default function LoginGoogleButton({ className = "" }) {
  const router = useRouter();
  const [loadingProvider, setLoadingProvider] = useState(null); // "google" | "probe" | null
  const [errorMsg, setErrorMsg] = useState("");

  const handleGoogle = useCallback(async () => {
    setErrorMsg("");
    setLoadingProvider("probe");

    const ok = await connectivityProbe(2500);

    if (!ok) {
      setLoadingProvider(null);7+
      setErrorMsg("No internet detected. Please check your internet connection and try again.");
      return;
    }

    // network ok -> start sign-in
    setLoadingProvider("google");

    try {
      // Ask next-auth for a response object instead of immediate redirect
      // Note: signIn can still redirect the browser immediately (res may be undefined) — that's expected.
      const res = await signIn("google", { redirect: false, callbackUrl: "/" });

      // If res is undefined, the browser probably navigated away to provider — nothing further to do.
      if (!res) {
        // don't clear loading immediately; the browser will navigate away. As a fallback, clear after a short delay.
        setTimeout(() => setLoadingProvider(null), 2000);
        return;
      }

      if (res.error) {
        // send user to /login?error=... (so your login page shows the friendly banner)
        router.replace(`/login?error=${encodeURIComponent(res.error)}`);
        return;
      }

      if (res.url) {
        // provider URL or callback returned — perform navigation
        window.location.href = res.url;
        return;
      }

      // fallback: show generic error and route to login
      router.replace(`/login?error=${encodeURIComponent("OAuthSignin")}`);
    } catch (err) {
      console.error("Google signIn error:", err);
      // Best-effort: route to login with generic OAuth error
      router.replace(`/login?error=${encodeURIComponent("OAuthSignin")}`);
    } finally {
      setLoadingProvider(null);
    }
  }, [router]);

  return (
    <div className="w-full max-w-xs mx-auto">
      <button
        type="button"
        onClick={handleGoogle}
        disabled={!!loadingProvider}
        aria-label="Login with Google"
        className={`w-full flex items-center justify-center gap-3 rounded-full border border-white/20 bg-white py-2 text-sm font-medium transition disabled:opacity-60 ${className}`}
      >
        {loadingProvider === "google" ? (
          <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden>
            <circle cx="12" cy="12" r="10" stroke="rgba(0,0,0,0.15)" strokeWidth="3" />
            <path d="M22 12a10 10 0 00-10-10" stroke="rgba(0,0,0,0.6)" strokeWidth="3" strokeLinecap="round" />
          </svg>
        ) : (
          <FcGoogle className="w-5 h-5" />
        )}
        <span>{loadingProvider === "google" ? "Connecting…" : "Login with Google"}</span>
      </button>

      {/* Error + retry UI */}
      {errorMsg ? (
        <div className="mt-3 text-center">
          <div className="text-sm text-rose-400 mb-2">{errorMsg}</div>
        </div>
      ) : null}
    </div>
  );
}
