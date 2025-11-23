"use client";

import React, { useEffect, useMemo } from "react";
import Image from "next/image";
import { FiX, FiTrash2, FiMinus, FiPlus } from "react-icons/fi";
import { useStore } from "@/app/lib/ZustandManager"; // adjust path if your store lives elsewhere
import { redirect } from "next/navigation";

export default function CartDrawer({
  open = false,
  onClose = () => {},
  items = [], // optional prop: if provided we use it; otherwise read from Zustand
  onRemove = () => {},
  onQtyChange = () => {},
}) {
  // Zustand selectors / actions
  const storeItems = useStore((s) => s.cart);
  const removeItem = useStore((s) => s.removeItem);
  const updateItemQuantity = useStore((s) => s.updateItemQuantity);

  // choose source of truth: prefer prop `items` if non-empty (keeps API compatibility),
  // otherwise use the Zustand cart.
  const itemsToUse = (Array.isArray(items) && items.length > 0) ? items : storeItems ?? [];

  // prevent background scrolling when open
  useEffect(() => {
    const original = typeof window !== "undefined" ? document.body.style.overflow : "";
    if (open) document.body.style.overflow = "hidden";
    return () => {
      if (typeof window !== "undefined") document.body.style.overflow = original;
    };
  }, [open]);

  // close when Escape pressed
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && open) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // subtotal is computed from the items that we render
  const subtotal = useMemo(
    () =>
      itemsToUse.reduce((sum, it) => {
        const price = Number(it.price || 0);
        const qty = Number(it.quantity || 1);
        return sum + price * qty;
      }, 0),
    [itemsToUse]
  );

  // Handler that updates Zustand and also calls optional prop callback
  const handleRemove = (id) => {
    try {
      // Update Zustand
      removeItem(id);
    } catch (err) {
      // swallow - keep UI stable
      console.error("removeItem failed", err);
    }
    // Call provided callback for backwards compatibility
    try {
      onRemove(id);
    } catch (err) {
      console.error("onRemove prop callback error", err);
    }
  };

  const handleQtyChange = (id, qty) => {
    // ensure qty is at least 1
    const safeQty = Math.max(1, Number(qty || 1));
    try {
      updateItemQuantity(id, safeQty);
    } catch (err) {
      console.error("updateItemQuantity failed", err);
    }
    try {
      onQtyChange(id, safeQty);
    } catch (err) {
      console.error("onQtyChange prop callback error", err);
    }
  };

  return (
    <>
      {/* overlay */}
      <div
        aria-hidden={!open}
        className={`fixed inset-0 bg-black/40 z-40 transition-opacity duration-300 ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />

      {/* drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-hidden={!open}
        className={`fixed inset-y-0 right-0 z-[9999] w-full sm:w-[420px] md:w-[480px] bg-white text-gray-900 shadow-xl transform transition-transform duration-300 flex flex-col`}
        style={{ transform: open ? "translateX(0%)" : "translateX(100%)" }}
      >
        {/* header */}
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <div>
            <h3 className="text-lg font-semibold">Your cart</h3>
            <p className="text-xs text-gray-500 mt-0.5">{itemsToUse.length} item{itemsToUse.length !== 1 ? "s" : ""}</p>
          </div>

          <button
            aria-label="Close cart"
            onClick={onClose}
            className="p-2 rounded-md hover:bg-gray-100 transition focus:outline-none focus:ring-2 focus:ring-emerald-200"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        {/* list (scrollable) */}
        <div className="px-5 py-4 overflow-y-auto flex-1 space-y-4 max-h-[calc(100vh-260px)]">
          {itemsToUse.length === 0 ? (
            <div className="text-center text-gray-500 py-12">
              <div className="mb-4">Your cart is empty</div>
              <div className="text-sm">Add items to get started.</div>
            </div>
          ) : (
            itemsToUse.map((it) => (
              <div
                key={it.id}
                className="flex gap-4 bg-gray-50 rounded-xl p-3 items-start shadow-sm"
              >
                {/* image */}
                <div className="relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-white">
                  <Image
                    src={it.image || "/products/placeholder.png"}
                    alt={it.name}
                    width={160}
                    height={160}
                    className="object-cover"
                  />
                </div>

                {/* details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="text-sm font-semibold text-gray-900 line-clamp-2">
                        {it.name}
                      </h4>
                      <p className="text-xs text-gray-500 mt-1">{it.weight}</p>
                    </div>

                    <div className="text-sm font-bold text-gray-900">
                      {`R ${it.price}`}
                    </div>
                  </div>

                  {/* qty + actions */}
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleQtyChange(it.id, Math.max(1, (it.quantity || 1) - 1))}
                        aria-label={`Decrease quantity for ${it.name}`}
                        className="p-1 rounded-md bg-white border hover:bg-gray-100 transition"
                      >
                        <FiMinus />
                      </button>

                      <div className="px-3 py-1 border rounded-md text-sm font-medium bg-white">
                        {it.quantity || 1}
                      </div>

                      <button
                        onClick={() => handleQtyChange(it.id, (it.quantity || 1) + 1)}
                        aria-label={`Increase quantity for ${it.name}`}
                        className="p-1 rounded-md bg-white border hover:bg-gray-100 transition"
                      >
                        <FiPlus />
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleRemove(it.id)}
                        aria-label={`Remove ${it.name}`}
                        className="text-sm text-rose-600 hover:underline flex items-center gap-2"
                      >
                        <FiTrash2 className="w-4 h-4" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* footer: subtotal + checkout */}
        <div className="px-5 py-4 border-t bg-gradient-to-t from-white/60 to-transparent">
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm text-gray-600">Subtotal</div>
            <div className="text-lg font-semibold">
              {`R ${subtotal}`}
            </div>
          </div>

          {itemsToUse.length !== 0 && 
            <div className="space-y-3">
              <button
                onClick={() => {
                  onClose(); 
                  redirect("/checkout");
                }}
                className="w-full rounded-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 font-semibold shadow"
              >
                Checkout
              </button>

              
            </div>
          }
          
        </div>
      </aside>
    </>
  );
}


















// "use client";

// import React, { useEffect, useMemo } from "react";
// import Image from "next/image";
// import { FiX, FiTrash2, FiMinus, FiPlus } from "react-icons/fi";

// export default function CartDrawer({
//   open = false,
//   onClose = () => {},
//   items = [],
//   onRemove = () => {},
//   onQtyChange = () => {},
// }) {
//   // prevent background scrolling when open
//   useEffect(() => {
//     const original = typeof window !== "undefined" ? document.body.style.overflow : "";
//     if (open) document.body.style.overflow = "hidden";
//     return () => {
//       if (typeof window !== "undefined") document.body.style.overflow = original;
//     };
//   }, [open]);

//   // close when Escape pressed
//   useEffect(() => {
//     const onKey = (e) => {
//       if (e.key === "Escape" && open) onClose();
//     };
//     window.addEventListener("keydown", onKey);
//     return () => window.removeEventListener("keydown", onKey);
//   }, [open, onClose]);

//   const subtotal = useMemo(
//     () =>
//       items.reduce((sum, it) => {
//         const price = Number(it.price || 0);
//         const qty = Number(it.quantity || 1);
//         return sum + price * qty;
//       }, 0),
//     [items]
//   );

//   return (
//     <>
//       {/* overlay */}
//       <div
//         aria-hidden={!open}
//         className={`fixed inset-0 bg-black/40 z-40 transition-opacity duration-300 ${
//           open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
//         }`}
//         onClick={onClose}
//       />

//       {/* drawer */}
//       <aside
//         role="dialog"
//         aria-modal="true"
//         aria-hidden={!open}
//         className={`fixed inset-y-0 right-0 z-[9999] w-full sm:w-[420px] md:w-[480px] bg-white text-gray-900 shadow-xl transform transition-transform duration-300 flex flex-col`}
//         style={{ transform: open ? "translateX(0%)" : "translateX(100%)" }}
//       >
//         {/* header */}
//         <div className="flex items-center justify-between px-5 py-4 border-b">
//           <div>
//             <h3 className="text-lg font-semibold">Your cart</h3>
//             <p className="text-xs text-gray-500 mt-0.5">{items.length} item{items.length !== 1 ? "s" : ""}</p>
//           </div>

//           <button
//             aria-label="Close cart"
//             onClick={onClose}
//             className="p-2 rounded-md hover:bg-gray-100 transition focus:outline-none focus:ring-2 focus:ring-emerald-200"
//           >
//             <FiX className="w-5 h-5" />
//           </button>
//         </div>

//         {/* list (scrollable) */}
//         <div className="px-5 py-4 overflow-y-auto flex-1 space-y-4 max-h-[calc(100vh-260px)]">
//           {items.length === 0 ? (
//             <div className="text-center text-gray-500 py-12">
//               <div className="mb-4">Your cart is empty</div>
//               <div className="text-sm">Add items to get started.</div>
//             </div>
//           ) : (
//             items.map((it) => (
//               <div
//                 key={it.id}
//                 className="flex gap-4 bg-gray-50 rounded-xl p-3 items-start shadow-sm"
//               >
//                 {/* image */}
//                 <div className="relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-white">
//                   <Image
//                     src={it.image || "/products/placeholder.png"}
//                     alt={it.name}
//                     width={160}
//                     height={160}
//                     className="object-cover"
//                   />
//                 </div>

//                 {/* details */}
//                 <div className="flex-1 min-w-0">
//                   <div className="flex items-start justify-between gap-2">
//                     <div className="min-w-0">
//                       <h4 className="text-sm font-semibold text-gray-900 line-clamp-2">
//                         {it.name}
//                       </h4>
//                       <p className="text-xs text-gray-500 mt-1">{it.weight}</p>
//                     </div>

//                     <div className="text-sm font-bold text-gray-900">
//                       {new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(it.price)}
//                     </div>
//                   </div>

//                   {/* qty + actions */}
//                   <div className="mt-3 flex items-center justify-between gap-3">
//                     <div className="flex items-center gap-2">
//                       <button
//                         onClick={() => onQtyChange(it.id, Math.max(1, (it.quantity || 1) - 1))}
//                         aria-label={`Decrease quantity for ${it.name}`}
//                         className="p-1 rounded-md bg-white border hover:bg-gray-100 transition"
//                       >
//                         <FiMinus />
//                       </button>

//                       <div className="px-3 py-1 border rounded-md text-sm font-medium bg-white">
//                         {it.quantity || 1}
//                       </div>

//                       <button
//                         onClick={() => onQtyChange(it.id, (it.quantity || 1) + 1)}
//                         aria-label={`Increase quantity for ${it.name}`}
//                         className="p-1 rounded-md bg-white border hover:bg-gray-100 transition"
//                       >
//                         <FiPlus />
//                       </button>
//                     </div>

//                     <div className="flex items-center gap-3">
//                       <button
//                         onClick={() => onRemove(it.id)}
//                         aria-label={`Remove ${it.name}`}
//                         className="text-sm text-rose-600 hover:underline flex items-center gap-2"
//                       >
//                         <FiTrash2 className="w-4 h-4" /> Remove
//                       </button>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             ))
//           )}
//         </div>

//         {/* footer: subtotal + checkout */}
//         <div className="px-5 py-4 border-t bg-gradient-to-t from-white/60 to-transparent">
//           <div className="flex items-center justify-between mb-4">
//             <div className="text-sm text-gray-600">Subtotal</div>
//             <div className="text-lg font-semibold">
//               {new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(subtotal)}
//             </div>
//           </div>

//           <div className="space-y-3">
//             <button
//               onClick={() => alert("Checkout flow - implement in app")}
//               className="w-full rounded-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 font-semibold shadow"
//             >
//               Checkout
//             </button>

//             <button
//               onClick={() => alert("Continue shopping")}
//               className="w-full rounded-full border border-gray-200 py-3 text-sm font-medium"
//             >
//               Continue shopping
//             </button>
//           </div>
//         </div>
//       </aside>
//     </>
//   );
// }
