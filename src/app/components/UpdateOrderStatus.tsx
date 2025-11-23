// components/UpdateOrderStatus.tsx
"use client";
import { LoaderIcon } from "lucide-react";
import { useTransition } from "react";

export default function UpdateOrderStatus({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: string;
}) {
  const [isPending, startTransition] = useTransition();

  function dispatchOrderUpdated(detail: any) {
    window.dispatchEvent(new CustomEvent("order-updated", { detail }));
  }

  async function updateStatus(status: string) {
    // optimistic UI event
    dispatchOrderUpdated({ id: orderId, status, optimistic: true });

    startTransition(async () => {
      try {
        const res = await fetch("/api/orders/update-status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId, status }),
        });
        const json = await res.json();
        if (!res.ok || json?.error) {
          window.dispatchEvent(new CustomEvent("order-update-failed", { detail: { id: orderId, prevStatus: currentStatus, error: json?.error ?? "Update failed" } }));
          return;
        }
        // final update event with server data
        window.dispatchEvent(new CustomEvent("order-updated", { detail: { ...json.data, optimistic: false } }));
      } catch (err) {
        window.dispatchEvent(new CustomEvent("order-update-failed", { detail: { id: orderId, prevStatus: currentStatus, error: String(err) } }));
      }
    });
  }

  return (
    <div className="flex flex-wrap gap-3">
      {currentStatus !== "shipped" && (
        <button
          onClick={() => updateStatus("shipped")}
          disabled={isPending}
          className="p-2 w-[161px] flex items-center justify-center rounded-lg bg-purple-600 text-white hover:bg-purple-700 transition"
        >
          {isPending ? <LoaderIcon className="animate-spin" /> : "Mark as Shipped"}
        </button>
      )}

      {currentStatus !== "delivered" && (
        <button
          onClick={() => updateStatus("delivered")}
          disabled={isPending}
          className="p-2 w-[161px] flex items-center justify-center rounded-lg bg-green-600 text-white hover:bg-green-700 transition"
        >
          {isPending ? <LoaderIcon className="animate-spin" /> : "Mark as Delivered"}
        </button>
      )}

      {currentStatus !== "cancelled" && (
        <button
          onClick={() => updateStatus("cancelled")}
          disabled={isPending}
          className="p-2 w-[127px] flex items-center justify-center rounded-lg bg-red-600 text-white hover:bg-red-700 transition"
        >
          {isPending ? <LoaderIcon className="animate-spin" /> : "Cancel Order"}
        </button>
      )}
    </div>
  );
}
