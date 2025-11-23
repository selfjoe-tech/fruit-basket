// components/shop/ProductDetail.tsx
"use client";

import React, { useMemo, useEffect, useState } from "react";
import { ProductCarousel } from "@/app/components/smaller components/ProductCarousel";
import { useStore } from "@/app/lib/ZustandManager";
import { FiMinus, FiPlus, FiShoppingCart } from "react-icons/fi";
import clsx from "clsx";

type AnyProduct = Record<string, any>;

export function ProductDetail({ product = {} as AnyProduct }) {
  const p = useMemo(() => {
    const images = Array.isArray(product.images) && product.images.length
      ? product.images
      : product.image
      ? [product.image]
      : [];

    return {
      vendor: product.vendor ?? "The Fruit Basket",
      title: product.title ?? product.name ?? "Product",
      id: product.id ?? product.productId ?? product.sku,
      price: Number(product.price ?? 0),
      oldPrice: product.oldPrice ?? null,
      discount: product.discount ?? null,
      sku: product.sku ?? product.id ?? "N/A",
      categories: product.categories ?? (product.category ? [product.category] : []),
      soldText: product.soldText ?? "",
      description: product.description ?? product.longDescription ?? "",
      images,
    };
  }, [product]);

  // --- select store pieces separately (no single object selector) ---
  // adjust keys to match your store (cart in provided store)
  const cart = useStore((s: any) => s.cart ?? []);
  const addItem = useStore((s: any) => s.addItem);
  const removeItem = useStore((s: any) => s.removeItem);
  const updateItemQuantity = useStore((s: any) => s.updateItemQuantity ?? s.updateQuantity ?? s.setItemQuantity ?? null);

  // find item in cart by productId (normalize)
  const productIdKey = String(p.id ?? "");
  const storeItem = cart.find(
    (it: any) =>
      String(it.productId ?? it.id ?? it.product_id) === productIdKey
  );
  const storeQty = Number(storeItem?.quantity ?? 0);

  // optimistic/local qty state (sync with store)
  const [qty, setQty] = useState<number>(storeQty);

  useEffect(() => {
    // sync when store changes
    setQty(storeQty);
  }, [storeQty]);

  // payload builder (keeps consistent shape)
  const itemPayload = useMemo(() => ({
    id: product.id ?? undefined,
    productId: String(p.id ?? product.sku ?? product.productId ?? ""),
    name: product.name ?? product.title ?? "Unnamed product",
    price: Number(product.price ?? 0),
    quantity: 1,
    meta: product.meta ?? {},
    image: product.image ?? product.image_url ?? "",
    weight: product.weight ?? product.unit ?? "",
    description: product.description ?? "",
  }), [product, p.id]);

  // handlers (optimistic updates)
  async function handleAdd() {
    setQty(1); // optimistic UI
    try {
      if (addItem) {
        await addItem(itemPayload);
        // store will update; useEffect will sync qty if needed
      }
    } catch (err) {
      console.error("addItem failed", err);
      // revert to storeQty on failure
      setQty(storeQty);
    }
  }

  async function handleIncrease() {
    const next = (qty || 0) + 1;
    setQty(next); // optimistic
    try {
      if (updateItemQuantity) {
        await updateItemQuantity(itemPayload.productId, next);
      } else if (addItem) {
        // fallback: call addItem which may increment existing item's qty
        await addItem(itemPayload);
      }
    } catch (err) {
      console.error("increase failed", err);
      setQty(storeQty);
    }
  }

  async function handleDecrease() {
    const next = Math.max(0, (qty || 0) - 1);
    setQty(next); // optimistic
    try {
      if (next === 0) {
        // remove
        if (removeItem) {
          await removeItem(itemPayload.productId);
        } else if (updateItemQuantity) {
          await updateItemQuantity(itemPayload.productId, 0);
        }
      } else {
        if (updateItemQuantity) {
          await updateItemQuantity(itemPayload.productId, next);
        } else {
          // fallback no-op
        }
      }
    } catch (err) {
      console.error("decrease failed", err);
      setQty(storeQty);
    }
  }

  const formattedOld = p.oldPrice
    ? new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(p.oldPrice)
    : null;

  return (
    <section className="w-full overflow-x-hidden">
      <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-sm">
        <div className="p-4 sm:p-6 md:p-8">
          <div className="max-h-[calc(100vh-5rem)] overflow-y-auto">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 items-start">
              <div className="md:col-span-7 min-w-0">
                <div className="rounded-xl bg-gray-50 overflow-hidden w-full flex items-center justify-center">
                  <ProductCarousel images={p.images} thumbnailSize={72} />
                </div>
              </div>

              <div className="md:col-span-5 min-w-0 flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <div className="text-xs text-gray-500">{p.vendor}</div>
                  <h1 className="text-lg sm:text-2xl md:text-3xl font-extrabold text-emerald-900 leading-tight break-words">
                    {p.title}
                  </h1>
                </div>

                <div className="w-full">
                  <div className="md:sticky md:top-6 md:pt-2">
                    <div className="flex items-baseline justify-between gap-4">
                      <div>
                        <div className="text-2xl md:text-3xl font-extrabold text-emerald-900">{`R ${p.price}`}</div>
                        {formattedOld && <div className="text-sm text-gray-400 line-through">{`R ${p.oldPrice}`}</div>}
                      </div>
                      {p.discount ? (
                        <div className="hidden md:flex items-center text-xs text-rose-600 font-semibold">{p.discount}% off</div>
                      ) : null}
                    </div>

                    {/* CTA container with smooth transition (keeps your UI) */}
                    <div className="mt-4">
                      <div className="relative">
                        <div className="h-[48px]">
                          {/* Add to cart button */}
                          <div
                            aria-hidden={qty > 0}
                            className={clsx(
                              "absolute inset-0 transition-all duration-200 ease-in-out flex items-center",
                              qty > 0 ? "opacity-0 scale-95 pointer-events-none" : "opacity-100 scale-100"
                            )}
                          >
                            <button
                              className="w-full flex items-center justify-center gap-2 rounded-md bg-green-400 text-white py-3 text-sm font-medium hover:opacity-95 transition"
                              aria-label={`Add ${product?.name ?? "product"} to cart`}
                              onClick={handleAdd}
                              type="button"
                            >
                              <FiShoppingCart size={18} />
                              Add to cart
                            </button>
                          </div>

                          {/* Qty controls */}
                          <div
                            aria-hidden={qty === 0}
                            className={clsx(
                              "absolute inset-0 transition-all duration-200 ease-in-out flex items-center justify-center",
                              qty === 0 ? "opacity-0 scale-95 pointer-events-none" : "opacity-100 scale-100"
                            )}
                          >
                            <div className="inline-flex items-center gap-2 rounded-md border px-2 py-1 bg-white shadow-sm">
                              <button
                                onClick={handleDecrease}
                                aria-label="Decrease quantity"
                                className="p-1 rounded-md bg-white border hover:bg-gray-100 transition"
                                type="button"
                              >
                                <FiMinus />
                              </button>

                              <div className="px-4 py-1 border rounded-md text-sm font-medium bg-white min-w-[48px] text-center">
                                {qty}
                              </div>

                              <button
                                onClick={handleIncrease}
                                aria-label="Increase quantity"
                                className="p-1 rounded-md bg-white border hover:bg-gray-100 transition"
                                type="button"
                              >
                                <FiPlus />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>

                <div className="mt-2 border-t pt-4 text-sm text-gray-700 space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-xs text-gray-500">SKU</div>
                      <div className="font-medium">{p.sku}</div>
                    </div>
                    <div className="text-xs text-rose-500">{p.soldText}</div>
                  </div>

                  <div>
                    <div className="text-xs text-gray-500 mb-2">Categories</div>
                    <div className="flex flex-wrap gap-2">
                      {p.categories.map((c: string, i: number) => (
                        <span key={i} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-600 text-white text-xs">
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-gray-500 mb-2">Description</div>
                    <p className="text-sm text-gray-700 leading-relaxed">{p.description}</p>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ height: 24 }} />
          </div>
        </div>
      </div>
    </section>
  );
}



// "use client";

// import React, { useMemo } from "react";
// import { FiShoppingCart } from "react-icons/fi";
// import { ProductCarousel } from "./smaller components/ProductCarousel"; // adjust path if your file is elsewhere

// export function ProductDetail({ product = {} }) {
//   // normalize product shape and images
//   const p = useMemo(() => {
//     const images = Array.isArray(product.images) && product.images.length
//       ? product.images
//       : product.image
//       ? [product.image]
//       : [];

//     return {
//       vendor: product.vendor ?? "The Fruit Basket",
//       title: product.title ?? product.name ?? "Product",
//       rating: product.rating ?? 4.5,
//       reviews: product.reviews ?? 0,
//       price: product.price ?? 0,
//       oldPrice: product.oldPrice ?? null,
//       discount: product.discount ?? null,
//       sku: product.sku ?? product.id ?? "N/A",
//       categories: product.categories ?? (product.category ? [product.category] : []),
//       soldText: product.soldText ?? "",
//       description: product.description ?? product.longDescription ?? "",
//       images,
//     };
//   }, [product]);

//   const formattedPrice = new Intl.NumberFormat(undefined, {
//     style: "currency",
//     currency: "USD",
//     minimumFractionDigits: 2,
//   }).format(p.price);

//   const formattedOld = p.oldPrice
//     ? new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(p.oldPrice)
//     : null;

//   return (
//     // Prevent horizontal scroll and allow only vertical scrolling inside content
//     <section className="w-full overflow-x-hidden">
//       <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-sm">
//         <div className="p-4 sm:p-6 md:p-8">
//           {/* Constrain vertical height of inner scrolling area for modal usage */}
//           <div className="max-h-[calc(100vh-5rem)] overflow-y-auto">
//             {/* Grid: stacked on mobile, controlled columns on desktop (12-grid for flexible proportions) */}
//             <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 items-start">
//               {/* LEFT: carousel - give it 7/12 on md+ */}
//               <div className="md:col-span-7 min-w-0">
//                 <div className="rounded-xl bg-gray-50 overflow-hidden w-full flex items-center justify-center">
//                   {/* ProductCarousel handles thumb placement and main image */}
//                   <ProductCarousel images={p.images} thumbnailSize={72} />
//                 </div>
//               </div>

//               {/* RIGHT: details & actions - 5/12 on md+ */}
//               <div className="md:col-span-5 min-w-0 flex flex-col gap-4">
//                 {/* Top: title, vendor */}
//                 <div className="flex flex-col gap-2">
//                   <div className="text-xs text-gray-500">{p.vendor}</div>
//                   <h1 className="text-lg sm:text-2xl md:text-3xl font-extrabold text-emerald-900 leading-tight break-words">
//                     {p.title}
//                   </h1>

//                   <div className="flex items-center gap-3 text-sm">
//                     <div className="flex items-center -ml-0.5">
//                       {Array.from({ length: 5 }).map((_, i) => {
//                         const filled = i < Math.round(p.rating);
//                         return (
//                           <svg
//                             key={i}
//                             viewBox="0 0 20 20"
//                             className={`w-4 h-4 ${filled ? "text-yellow-400" : "text-gray-300"}`}
//                             fill={filled ? "currentColor" : "none"}
//                             stroke="currentColor"
//                           >
//                             <path d="M10 1.6l2.3 4.7 5.2.7-3.8 3.4.9 5.1L10 13.8 5.4 15.9l.9-5.1L2.5 7.4l5.2-.7L10 1.6z" />
//                           </svg>
//                         );
//                       })}
//                     </div>
//                     <div className="text-sm text-gray-600">
//                       {p.rating} • {p.reviews} review{p.reviews !== 1 ? "s" : ""}
//                     </div>
//                   </div>
//                 </div>

//                 {/* Price & CTA area - sticky on desktop so it's always visible without squashing */}
//                 <div className="w-full">
//                   <div className="md:sticky md:top-6 md:pt-2">
//                     {/* Price (mobile shows under title too) */}
//                     <div className="flex items-baseline justify-between gap-4">
//                       <div>
//                         <div className="text-2xl md:text-3xl font-extrabold text-emerald-900">{formattedPrice}</div>
//                         {formattedOld && <div className="text-sm text-gray-400 line-through">{formattedOld}</div>}
//                       </div>
//                       {p.discount ? (
//                         <div className="hidden md:flex items-center text-xs text-rose-600 font-semibold">{p.discount}% off</div>
//                       ) : null}
//                     </div>

//                     {/* CTA buttons */}
//                     <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:gap-3 gap-3">
//                       <button
//                         type="button"
//                         className="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-3 font-semibold shadow"
//                       >
//                         <FiShoppingCart />
//                         Add to cart
//                       </button>

//                       <button
//                         type="button"
//                         className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-gray-200 px-4 py-3 text-sm"
//                       >
//                         Save for later
//                       </button>
//                     </div>
//                   </div>
//                 </div>

//                 {/* Meta: SKU / sold / categories / description */}
//                 <div className="mt-2 border-t pt-4 text-sm text-gray-700 space-y-4">
//                   <div className="flex items-start justify-between gap-4">
//                     <div>
//                       <div className="text-xs text-gray-500">SKU</div>
//                       <div className="font-medium">{p.sku}</div>
//                     </div>
//                     <div className="text-xs text-rose-500">{p.soldText}</div>
//                   </div>

//                   <div>
//                     <div className="text-xs text-gray-500 mb-2">Categories</div>
//                     <div className="flex flex-wrap gap-2">
//                       {p.categories.map((c, i) => (
//                         <span key={i} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-600 text-white text-xs">
//                           {c}
//                         </span>
//                       ))}
//                     </div>
//                   </div>

//                   <div>
//                     <div className="text-xs text-gray-500 mb-2">Description</div>
//                     <p className="text-sm text-gray-700 leading-relaxed">{p.description}</p>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* small footer spacing to ensure comfortable scroll area on mobile */}
//             <div style={{ height: 24 }} />
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }









// // components/ProductDetail.jsx
// "use client";

// import React, { useState } from "react";
// import { FiShoppingCart } from "react-icons/fi";
// import { Badge } from "@/components/ui/badge"
// import { Category } from "./Category";
// import { ProductCarousel } from "../components/smaller components/ProductCarousel"


// export function ProductDetail({
//   product = {
//     vendor: "The Fruit Basket",
//     title: "Bobs red mill whole wheat",
//     rating: 4.5,
//     reviews: 15,
//     price: 429.12,
//     oldPrice: 499.0,
//     discount: 14, // percent
//     sku: "MB3442",
//     categories: ["Fruit", "Vegetable", "Snack"],
//     soldText: "100 sold in last 35 hour",
//     description:
//       "Coconut Oil is a great-tasting, nutritious alternative to use when cooking or baking. Coconut Oil is a naturally rich source of medium-chain triglycerides (MCTs) and has a high smoke point.",
//     images: ["/placeholder", "/placeholder", "/placeholder", "/placeholder"],
//   },
// }) {
//   const [selected, setSelected] = useState(0);
//   const images = ["/products/blueberries.jpg", "/products/bananas.jpg", "/rainbow-fruits.png",]

//   const formattedPrice = new Intl.NumberFormat(undefined, {
//     style: "currency",
//     currency: "USD",
//     minimumFractionDigits: 2,
//   }).format(product.price);

//   const formattedOld = product.oldPrice
//     ? new Intl.NumberFormat(undefined, {
//         style: "currency",
//         currency: "USD",
//       }).format(product.oldPrice)
//     : null;

//   return (
//     <section className="w-full px-4 py-8">
//       <div className="max-w-7xl mx-auto bg-white rounded-2xl p-4 md:p-8 shadow-sm">
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//           {/* LEFT: images */}
//           <div className="space-y-4">
//             <div className="relative bg-gray-50 rounded-xl h-[420px] flex items-center justify-center overflow-hidden">
//               {/* discount badge */}
              

              
//               <ProductCarousel images={images} thumbnailSize={64} />
//             </div>

            
//           </div>

//           {/* RIGHT: product info */}
//           <div className="flex flex-col justify-start">
//             <div className="flex items-center gap-3 text-sm text-rose-500">
//               {/* small timer icon */}
//               <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none"><path d="M12 7v6l4 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
//             </div>

//             <div className="mt-3">
//               <div className="text-xs text-gray-400">{product.vendor}</div>
//               <h1 className="mt-2 text-2xl sm:text-3xl md:text-4xl font-extrabold text-emerald-900">
//                 {product.title}
//               </h1>

//               {/* rating */}
//               <div className="mt-2 flex items-center gap-3">
//                 <div className="flex items-center -ml-0.5">
//                   {Array.from({ length: 5 }).map((_, i) => {
//                     const filled = i < Math.round(product.rating);
//                     return (
//                       <svg key={i} viewBox="0 0 20 20" className={`w-4 h-4 ${filled ? "text-yellow-400" : "text-gray-300"}`} fill={filled ? "currentColor" : "none"} stroke="currentColor">
//                         <path d="M10 1.6l2.3 4.7 5.2.7-3.8 3.4.9 5.1L10 13.8 5.4 15.9l.9-5.1L2.5 7.4l5.2-.7L10 1.6z" />
//                       </svg>
//                     );
//                   })}
//                 </div>
//                 <a href="#" className="text-sm text-gray-500 hover:underline">
//                   {product.rating} Rating ({product.reviews} reviews)
//                 </a>
//               </div>

//               {/* price */}
//               <div className="mt-5 flex items-end gap-4">
//                 <div>
//                   <div className="text-3xl font-extrabold text-emerald-900">{formattedPrice}</div>
//                   {formattedOld && <div className="text-sm text-gray-400 line-through">{formattedOld}</div>}
//                 </div>

//                 <div className="ml-auto flex items-center gap-3">
//                   <button className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-full border border-emerald-200 text-emerald-700 hover:bg-emerald-50 transition">
//                     <FiShoppingCart size={18} />
//                     Add to cart
//                   </button>

//                 </div>
//               </div>

//               {/* wishlist / compare */}
//               <div className="mt-5 flex flex-col sm:flex-row sm:items-center sm:gap-6 gap-3">
//                 <div className="flex items-center gap-4">
//                   <button className="text-sm text-emerald-600 hover:underline flex items-center gap-2">
//                     <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.7 0L12 5.7 10.9 4.6a5.5 5.5 0 1 0-7.7 7.7l1.1 1.1L12 21l8.7-8.7 1-1.1a5.5 5.5 0 0 0 0-7.7z" stroke="currentColor" strokeWidth="1" /></svg>
//                     ADD TO WISHLIST
//                   </button>
//                 </div>
//               </div>

//               {/* meta */}
//               <div className="mt-6 border-t pt-4 text-sm text-gray-600">
//                 <div className="flex items-center justify-between">
//                   <div>
//                     <div className="font-semibold text-sm text-gray-800">SKU: <span className="font-normal text-gray-600">{product.sku}</span></div>
//                     <div className="text-xs text-gray-500 mt-1">Categories: 
//                         <div className="flex w-full flex-wrap gap-2">
//                             {product.categories.map((category, id) => (
//                                     <button
//                                     key={id}
//                                         className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-emerald-600 text-white font-semibold shadow-lg
//                                         hover:bg-emerald-700 active:translate-y-0.5 transform transition
//                                         focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300
//                                         disabled:opacity-50 disabled:cursor-not-allowed h-2"
//                                     >
//                                     {category}
//                                     </button> 
//                                 ))
//                             }
//                         </div>
                   
                        
//                     </div>
//                   </div>

//                   <div className="text-sm text-rose-500 flex items-center gap-2">{product.soldText}</div>
//                 </div>

//                 <p className="mt-4 text-sm text-gray-700">{product.description}</p>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }
