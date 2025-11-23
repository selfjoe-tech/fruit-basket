// components/MobileCartDrawer.jsx
"use client";

import React, { useEffect, useMemo } from "react";
import Image from "next/image";
import { FiArrowLeft, FiTrash2, FiMinus, FiPlus } from "react-icons/fi";
import { useStore } from "@/app/lib/ZustandManager"; // adjust path if your store lives elsewhere
import { useRouter } from "next/navigation";

// shadcn Drawer components (path may vary in your repo)
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerFooter,
  DrawerClose,
} from "@/components/ui/drawer";

/**
 * MobileCartDrawer (no history management here)
 * props: open, onClose, items, onRemove, onQtyChange
 */
export default function MobileCartDrawer({
  open = false,
  onClose = () => {},
  items = [],
  onRemove = () => {},
  onQtyChange = () => {},
}) {
  const router = useRouter();

  // Zustand selectors / actions
  const storeItems = useStore((s) => s.cart);
  const removeItem = useStore((s) => s.removeItem);
  const updateItemQuantity = useStore((s) => s.updateItemQuantity);

  // prefer prop `items` when provided and non-empty; otherwise use Zustand cart
  const itemsToUse = Array.isArray(items) && items.length > 0 ? items : storeItems ?? [];

  // keep body overflow locked while open
  useEffect(() => {
    const originalOverflow = typeof window !== "undefined" ? document.body.style.overflow : "";
    if (open) document.body.style.overflow = "hidden";
    return () => {
      if (typeof window !== "undefined") document.body.style.overflow = originalOverflow;
    };
  }, [open]);

  const subtotal = useMemo(
    () => itemsToUse.reduce((sum, it) => sum + (Number(it.price || 0) * Number(it.quantity || 1)), 0),
    [itemsToUse]
  );

  // handlers that update Zustand and call prop callbacks
  const handleRemove = (id) => {
    try {
      removeItem(id);
    } catch (err) {
      console.error("removeItem failed", err);
    }
    try {
      onRemove(id);
    } catch (err) {
      console.error("onRemove prop callback error", err);
    }
  };

  const handleQtyChange = (id, qty) => {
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

  // When the Drawer requests to close, call onClose prop
  const handleOpenChange = (nextOpen) => {
    if (!nextOpen) onClose();
  };

  return (
    <Drawer open={open} onOpenChange={handleOpenChange}>
      {/* only render mobile drawer content (shadcn Drawer still renders overlay) */}
      <DrawerContent className="sm:hidden fixed left-0 right-0 bottom-0 z-50">
        <div className="mx-4 mb-safe rounded-t-2xl bg-white/95 backdrop-blur-md shadow-lg border border-gray-100 overflow-hidden">
          <div className="flex items-center gap-3 px-3 py-3 border-b">
            <button
              type="button"
              aria-label="Close cart"
              onClick={onClose}
              className="p-2 rounded-md hover:bg-gray-100 transition focus:outline-none focus:ring-2 focus:ring-yellow-300"
            >
              <FiArrowLeft className="w-5 h-5 text-gray-700" />
            </button>
            <div>
              <h3 className="text-sm font-semibold">Your cart</h3>
              <p className="text-xs text-gray-500 mt-0.5">
                {itemsToUse.length} item{itemsToUse.length !== 1 ? "s" : ""}
              </p>
            </div>
          </div>

          <div className="px-4 pt-4 pb-6 max-h-[60vh] overflow-y-auto space-y-4">
            {itemsToUse.length === 0 ? (
              <div className="text-center text-gray-500 py-12">
                <div className="mb-2">Your cart is empty</div>
                <div className="text-sm">Add items to get started.</div>
              </div>
            ) : (
              itemsToUse.map((it) => (
                <div key={it.id} className="flex gap-3 bg-gray-50 rounded-xl p-3 items-start shadow-sm">
                  <div className="relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-white">
                    <Image
                      src={it.image || "/products/placeholder.png"}
                      alt={it.name}
                      width={160}
                      height={160}
                      className="object-cover"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="text-sm font-semibold text-gray-900 line-clamp-2">{it.name}</h4>
                        <p className="text-xs text-gray-500 mt-1">{it.weight}</p>
                      </div>
                      <div className="text-sm font-bold text-gray-900">
                        {new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(it.price)}
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleQtyChange(it.id, Math.max(1, (it.quantity || 1) - 1))}
                          aria-label={`Decrease quantity for ${it.name}`}
                          className="p-1 rounded-md bg-white border hover:bg-gray-100 transition"
                        >
                          <FiMinus />
                        </button>
                        <div className="px-3 py-1 border rounded-md text-sm font-medium bg-white">{it.quantity || 1}</div>
                        <button
                          type="button"
                          onClick={() => handleQtyChange(it.id, (it.quantity || 1) + 1)}
                          aria-label={`Increase quantity for ${it.name}`}
                          className="p-1 rounded-md bg-white border hover:bg-gray-100 transition"
                        >
                          <FiPlus />
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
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

          <div className="px-4 pb-6 pt-2 border-t bg-gradient-to-t from-white/60 to-transparent">
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm text-gray-600">Subtotal</div>
              <div className="text-lg font-semibold">{new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(subtotal)}</div>
            </div>


            {itemsToUse.length !== 0 &&
              <div className="space-y-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  router.push("/checkout");
                }}
                className="w-full rounded-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 font-semibold shadow"
              >
                Checkout
              </button>
              <button type="button" onClick={onClose} className="w-full rounded-full border border-gray-200 py-3 text-sm font-medium">
                Continue shopping
              </button>
            </div>
            }
            
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}












// "use client";

// import React, { useEffect, useMemo } from "react";
// import Image from "next/image";
// import { FiArrowLeft, FiTrash2, FiMinus, FiPlus } from "react-icons/fi";
// import { useStore } from "@/app/lib/ZustandManager"; // adjust path if your store lives elsewhere
// import { redirect } from "next/navigation";
// /**
//  * MobileCartDrawer (no history management here)
//  * props: open, onClose, items, onRemove, onQtyChange
//  */
// export default function MobileCartDrawer({ open = false, onClose = () => {}, items = [], onRemove = () => {}, onQtyChange = () => {} }) {
//   // Zustand selectors / actions
//   const storeItems = useStore((s) => s.cart);
//   const removeItem = useStore((s) => s.removeItem);
//   const updateItemQuantity = useStore((s) => s.updateItemQuantity);

//   // prefer prop `items` when provided and non-empty; otherwise use Zustand cart
//   const itemsToUse = Array.isArray(items) && items.length > 0 ? items : storeItems ?? [];

//   useEffect(() => {
//     if (!open) return;
//     const originalOverflow = typeof window !== "undefined" ? document.body.style.overflow : "";
//     if (typeof document !== "undefined") document.body.style.overflow = "hidden";
//     const onKey = (e) => {
//       if (e.key === "Escape") onClose();
//     };
//     window.addEventListener("keydown", onKey);
//     return () => {
//       window.removeEventListener("keydown", onKey);
//       if (typeof document !== "undefined") document.body.style.overflow = originalOverflow;
//     };
//   }, [open, onClose]);

//   const subtotal = useMemo(
//     () => itemsToUse.reduce((sum, it) => sum + (Number(it.price || 0) * Number(it.quantity || 1)), 0),
//     [itemsToUse]
//   );

//   // handlers that update Zustand and call prop callbacks
//   const handleRemove = (id) => {
//     try {
//       removeItem(id);
//     } catch (err) {
//       console.error("removeItem failed", err);
//     }
//     try {
//       onRemove(id);
//     } catch (err) {
//       console.error("onRemove prop callback error", err);
//     }
//   };

//   const handleQtyChange = (id, qty) => {
//     const safeQty = Math.max(1, Number(qty || 1));
//     try {
//       updateItemQuantity(id, safeQty);
//     } catch (err) {
//       console.error("updateItemQuantity failed", err);
//     }
//     try {
//       onQtyChange(id, safeQty);
//     } catch (err) {
//       console.error("onQtyChange prop callback error", err);
//     }
//   };

//   return (
//     <>
//       <div aria-hidden={!open} className={`fixed inset-0 bg-black/40 z-40 transition-opacity duration-200 ${open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`} onClick={onClose} />

//       <div role="dialog" aria-modal="true" aria-hidden={!open} className={`fixed left-0 right-0 bottom-0 z-50 sm:hidden transform transition-transform duration-200 ease-out`} style={{ transform: open ? "translateY(0%)" : "translateY(100%)" }}>
//         <div className="mx-4 mb-safe rounded-t-2xl bg-white/95 backdrop-blur-md shadow-lg border border-gray-100 overflow-hidden">
//           <div className="flex items-center gap-3 px-3 py-3 border-b">
//             <button type="button" aria-label="Close cart" onClick={onClose} className="p-2 rounded-md hover:bg-gray-100 transition focus:outline-none focus:ring-2 focus:ring-yellow-300">
//               <FiArrowLeft className="w-5 h-5 text-gray-700" />
//             </button>
//             <div>
//               <h3 className="text-sm font-semibold">Your cart</h3>
//               <p className="text-xs text-gray-500 mt-0.5">{itemsToUse.length} item{itemsToUse.length !== 1 ? "s" : ""}</p>
//             </div>
//           </div>

//           <div className="px-4 pt-4 pb-6 max-h-[60vh] overflow-y-auto space-y-4">
//             {itemsToUse.length === 0 ? (
//               <div className="text-center text-gray-500 py-12">
//                 <div className="mb-2">Your cart is empty</div>
//                 <div className="text-sm">Add items to get started.</div>
//               </div>
//             ) : (
//               itemsToUse.map((it) => (
//                 <div key={it.id} className="flex gap-3 bg-gray-50 rounded-xl p-3 items-start shadow-sm">
//                   <div className="relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-white">
//                     <Image src={it.image || "/products/placeholder.png"} alt={it.name} width={160} height={160} className="object-cover" />
//                   </div>

//                   <div className="flex-1 min-w-0">
//                     <div className="flex items-start justify-between gap-2">
//                       <div className="min-w-0">
//                         <h4 className="text-sm font-semibold text-gray-900 line-clamp-2">{it.name}</h4>
//                         <p className="text-xs text-gray-500 mt-1">{it.weight}</p>
//                       </div>
//                       <div className="text-sm font-bold text-gray-900">
//                         {new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(it.price)}
//                       </div>
//                     </div>

//                     <div className="mt-3 flex items-center justify-between gap-3">
//                       <div className="flex items-center gap-2">
//                         <button type="button" onClick={() => handleQtyChange(it.id, Math.max(1, (it.quantity || 1) - 1))} aria-label={`Decrease quantity for ${it.name}`} className="p-1 rounded-md bg-white border hover:bg-gray-100 transition"><FiMinus /></button>
//                         <div className="px-3 py-1 border rounded-md text-sm font-medium bg-white">{it.quantity || 1}</div>
//                         <button type="button" onClick={() => handleQtyChange(it.id, (it.quantity || 1) + 1)} aria-label={`Increase quantity for ${it.name}`} className="p-1 rounded-md bg-white border hover:bg-gray-100 transition"><FiPlus /></button>
//                       </div>

//                       <div className="flex items-center gap-3">
//                         <button type="button" onClick={() => handleRemove(it.id)} aria-label={`Remove ${it.name}`} className="text-sm text-rose-600 hover:underline flex items-center gap-2"><FiTrash2 className="w-4 h-4" /> Remove</button>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               ))
//             )}
//           </div>

//           <div className="px-4 pb-6 pt-2 border-t bg-gradient-to-t from-white/60 to-transparent">
//             <div className="flex items-center justify-between mb-3">
//               <div className="text-sm text-gray-600">Subtotal</div>
//               <div className="text-lg font-semibold">{new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(subtotal)}</div>
//             </div>

//             <div className="space-y-3">
//               <button type="button" onClick={() => { onClose(); redirect("/checkout");  }} className="w-full rounded-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 font-semibold shadow">Checkout</button>
//               <button type="button" onClick={onClose} className="w-full rounded-full border border-gray-200 py-3 text-sm font-medium">Continue shopping</button>
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// }




// // // components/MobileCartDrawer.jsx
// // "use client";

// // import React, { useEffect, useMemo } from "react";
// // import Image from "next/image";
// // import { FiArrowLeft, FiTrash2, FiMinus, FiPlus } from "react-icons/fi";

// // /**
// //  * MobileCartDrawer (no history management here)
// //  * props: open, onClose, items, onRemove, onQtyChange
// //  */
// // export default function MobileCartDrawer({ open = false, onClose = () => {}, items = [], onRemove = () => {}, onQtyChange = () => {} }) {
// //   useEffect(() => {
// //     if (!open) return;
// //     const originalOverflow = document.body.style.overflow;
// //     document.body.style.overflow = "hidden";
// //     const onKey = (e) => {
// //       if (e.key === "Escape") onClose();
// //     };
// //     window.addEventListener("keydown", onKey);
// //     return () => {
// //       window.removeEventListener("keydown", onKey);
// //       document.body.style.overflow = originalOverflow;
// //     };
// //   }, [open, onClose]);

// //   const subtotal = useMemo(
// //     () => items.reduce((sum, it) => sum + (Number(it.price || 0) * Number(it.quantity || 1)), 0),
// //     [items]
// //   );

// //   return (
// //     <>
// //       <div aria-hidden={!open} className={`fixed inset-0 bg-black/40 z-40 transition-opacity duration-200 ${open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`} onClick={onClose} />

// //       <div role="dialog" aria-modal="true" aria-hidden={!open} className={`fixed left-0 right-0 bottom-0 z-50 sm:hidden transform transition-transform duration-200 ease-out`} style={{ transform: open ? "translateY(0%)" : "translateY(100%)" }}>
// //         <div className="mx-4 mb-safe rounded-t-2xl bg-white/95 backdrop-blur-md shadow-lg border border-gray-100 overflow-hidden">
// //           <div className="flex items-center gap-3 px-3 py-3 border-b">
// //             <button type="button" aria-label="Close cart" onClick={onClose} className="p-2 rounded-md hover:bg-gray-100 transition focus:outline-none focus:ring-2 focus:ring-yellow-300">
// //               <FiArrowLeft className="w-5 h-5 text-gray-700" />
// //             </button>
// //             <div>
// //               <h3 className="text-sm font-semibold">Your cart</h3>
// //               <p className="text-xs text-gray-500 mt-0.5">{items.length} item{items.length !== 1 ? "s" : ""}</p>
// //             </div>
// //           </div>

// //           <div className="px-4 pt-4 pb-6 max-h-[60vh] overflow-y-auto space-y-4">
// //             {items.length === 0 ? (
// //               <div className="text-center text-gray-500 py-12">
// //                 <div className="mb-2">Your cart is empty</div>
// //                 <div className="text-sm">Add items to get started.</div>
// //               </div>
// //             ) : (
// //               items.map((it) => (
// //                 <div key={it.id} className="flex gap-3 bg-gray-50 rounded-xl p-3 items-start shadow-sm">
// //                   <div className="relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-white">
// //                     <Image src={it.image || "/products/placeholder.png"} alt={it.name} width={160} height={160} className="object-cover" />
// //                   </div>

// //                   <div className="flex-1 min-w-0">
// //                     <div className="flex items-start justify-between gap-2">
// //                       <div className="min-w-0">
// //                         <h4 className="text-sm font-semibold text-gray-900 line-clamp-2">{it.name}</h4>
// //                         <p className="text-xs text-gray-500 mt-1">{it.weight}</p>
// //                       </div>
// //                       <div className="text-sm font-bold text-gray-900">
// //                         {new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(it.price)}
// //                       </div>
// //                     </div>

// //                     <div className="mt-3 flex items-center justify-between gap-3">
// //                       <div className="flex items-center gap-2">
// //                         <button type="button" onClick={() => onQtyChange(it.id, Math.max(1, (it.quantity || 1) - 1))} aria-label={`Decrease quantity for ${it.name}`} className="p-1 rounded-md bg-white border hover:bg-gray-100 transition"><FiMinus /></button>
// //                         <div className="px-3 py-1 border rounded-md text-sm font-medium bg-white">{it.quantity || 1}</div>
// //                         <button type="button" onClick={() => onQtyChange(it.id, (it.quantity || 1) + 1)} aria-label={`Increase quantity for ${it.name}`} className="p-1 rounded-md bg-white border hover:bg-gray-100 transition"><FiPlus /></button>
// //                       </div>

// //                       <div className="flex items-center gap-3">
// //                         <button type="button" onClick={() => onRemove(it.id)} aria-label={`Remove ${it.name}`} className="text-sm text-rose-600 hover:underline flex items-center gap-2"><FiTrash2 className="w-4 h-4" /> Remove</button>
// //                       </div>
// //                     </div>
// //                   </div>
// //                 </div>
// //               ))
// //             )}
// //           </div>

// //           <div className="px-4 pb-6 pt-2 border-t bg-gradient-to-t from-white/60 to-transparent">
// //             <div className="flex items-center justify-between mb-3">
// //               <div className="text-sm text-gray-600">Subtotal</div>
// //               <div className="text-lg font-semibold">{new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(subtotal)}</div>
// //             </div>

// //             <div className="space-y-3">
// //               <button type="button" onClick={() => { /* navigate or close */ }} className="w-full rounded-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 font-semibold shadow">Checkout</button>
// //               <button type="button" onClick={onClose} className="w-full rounded-full border border-gray-200 py-3 text-sm font-medium">Continue shopping</button>
// //             </div>
// //           </div>
// //         </div>
// //       </div>
// //     </>
// //   );
// // }
