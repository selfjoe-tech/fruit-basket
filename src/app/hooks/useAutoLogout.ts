// hooks/useAutoLogout.ts
"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function useAutoLogout() {
  const router = useRouter();
  useEffect(() => {
    const exp = Number(document.cookie.split("; ").find(c => c.startsWith("session_exp="))?.split("=")[1] || 0);
    if (!exp) {
      // nothing — rely on server middleware
      return;
    }
    const now = Math.floor(Date.now() / 1000);
    const msLeft = (exp - now) * 1000;
    if (msLeft <= 0) {
      router.push("/admin-login");
      return;
    }
    const t = window.setTimeout(() => router.push("/admin-login"), msLeft + 1000);
    return () => clearTimeout(t);
  }, [router]);
}
