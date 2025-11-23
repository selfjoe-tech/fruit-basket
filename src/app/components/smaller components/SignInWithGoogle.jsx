// components/SignInWithGoogle.jsx
"use client";

import React, { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { signIn } from "next-auth/react";

export default function SignInWithGoogle({ redirectTo = "/", className = "" }) {
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    setLoading(true);
    try {
      // ask NextAuth for a response object instead of redirecting immediately
      const res = await signIn("google", { redirect: false, callbackUrl: redirectTo });
      console.log(res)
      console.log("I'm here")
      // If res is falsy the browser likely already navigated.
      if (!res) return;

      if (res.error) {
        console.error("NextAuth google error:", res.error);
        // show toast / UI; for demo we just console.error
        setLoading(false);
        return;
      }

      // If NextAuth returned a url, navigate there (provider auth URL)
      if (res.url) {
        // hard-navigate to provider url
        window.location.href = res.url;
        return;
      }

      // fallback
      setLoading(false);
    } catch (err) {
      console.error("Google signIn error:", err);
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      aria-label="Login with Google"
      className={`w-full flex items-center justify-center gap-3 rounded-full border border-white/20 bg-white py-2 text-sm font-medium transition disabled:opacity-60 ${className}`}
    >
      {loading ? (
        <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden>
          <circle cx="12" cy="12" r="10" stroke="rgba(0,0,0,0.15)" strokeWidth="3" />
          <path d="M22 12a10 10 0 00-10-10" stroke="rgba(0,0,0,0.6)" strokeWidth="3" strokeLinecap="round" />
        </svg>
      ) : (
        <FcGoogle className="w-5 h-5" />
      )}
      <span>{loading ? "Redirecting…" : "Login with Google"}</span>
    </button>
  );
}
