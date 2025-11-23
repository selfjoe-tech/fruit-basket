// components/markSeenOnView.tsx
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function MarkSeenOnView({ orderId }: { orderId: string }) {
  const router = useRouter();

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        // POST only the orderId; the server will derive the current admin id from session.
        const res = await fetch("/api/orders/mark-seen", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId }),
        });

        if (!mounted) return;

        if (res.status === 401) {
          // session expired or invalid — go to login
          router.push("/admin-login");
          return;
        }

        // You can inspect response if you need for debugging:
        // const json = await res.json();
        // console.log("mark-seen response", json);

      } catch (err) {
        // Non-fatal: we don't want the page to crash if marking seen fails
        console.error("mark-seen on view failed", err);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [orderId, router]);

  return null;
}
