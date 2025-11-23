// app/components/ProductCard.tsx
"use client";

import Link from "next/link";
import Image from "next/image";
import { FiShoppingCart, FiMinus, FiPlus } from "react-icons/fi";
import { openSans } from "@/app/lib/fonts";
import { useStore } from "@/app/lib/ZustandManager";
import React, { useEffect, useMemo, useState } from "react";

/**
 * Simple slugify for product names -> url-friendly
 */
function slugify(input?: string | null) {
  if (!input) return "";
  return String(input)
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "") // remove non-word chars
    .replace(/\s+/g, "-") // spaces -> dashes
    .replace(/-+/g, "-"); // collapse multiple dashes
}

export const ProductCard = ({ product }: { product: any }) => {
  // store actions/selectors (separate selectors to avoid infinite re-renders)
  const cart = useStore((s: any) => s.cart ?? []);
  const addItem = useStore((s: any) => s.addItem);
  const removeItem = useStore((s: any) => s.removeItem);
  const updateItemQuantity = useStore((s: any) => s.updateItemQuantity ?? s.updateQuantity ?? s.setItemQuantity ?? null);

  // canonical product id string used to match cart items
  const productId = useMemo(
    () => String(product?.id ?? product?.sku ?? product?.productId ?? ""),
    [product]
  );

  // find cart item and derive storeQty
  const storeItem = cart.find(
    (it: any) => String(it.productId ?? it.id ?? it.product_id) === productId
  );
  const storeQty = Number(storeItem?.quantity ?? 0);

  // local optimistic qty state (synced to storeQty)
  const [qty, setQty] = useState<number>(storeQty);
  useEffect(() => setQty(storeQty), [storeQty]);

  // payload builder
  const itemPayload = useMemo(
    () => ({
      id: product.id ?? undefined,
      productId,
      name: product.name ?? product.title ?? "Unnamed product",
      price: Number(product.price ?? 0),
      quantity: 1,
      meta: product.meta ?? {},
      image: product.image ?? product.image_url ?? "",
      weight: product.weight ?? product.unit ?? "",
      description: product.description ?? "",
    }),
    [product, productId]
  );

  // optimistic handlers
  const handleAdd = async () => {
    setQty(1); // optimistic
    try {
      if (addItem) {
        await addItem(itemPayload);
      }
    } catch (err) {
      console.error("addItem failed", err);
      setQty(storeQty);
    }
  };

  const handleIncrease = async () => {
    const next = (qty || 0) + 1;
    setQty(next);
    try {
      if (updateItemQuantity) {
        await updateItemQuantity(productId, next);
      } else if (addItem) {
        // fallback increment behavior
        await addItem(itemPayload);
      }
    } catch (err) {
      console.error("increase failed", err);
      setQty(storeQty);
    }
  };

  const handleDecrease = async () => {
    const next = Math.max(0, (qty || 0) - 1);
    setQty(next);
    try {
      if (next === 0) {
        if (removeItem) {
          await removeItem(productId);
        } else if (updateItemQuantity) {
          await updateItemQuantity(productId, 0);
        }
      } else {
        if (updateItemQuantity) {
          await updateItemQuantity(productId, next);
        }
      }
    } catch (err) {
      console.error("decrease failed", err);
      setQty(storeQty);
    }
  };

  // slug and link
  const slugBase = product?.name ?? product?.title ?? product?.id ?? "";
  const slug = slugify(slugBase);

  return (
    <div className="relative bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex flex-col">
      {/* Image area -> link to product page */}
      <Link
        href={`/shop/${encodeURIComponent(slug)}`}
        aria-label={`Open details for ${product?.name ?? "product"}`}
        className="rounded-lg overflow-hidden bg-gray-50 flex items-center justify-center mb-4 block w-full"
      >
        {product?.image ? (
          <div className="w-full">
            <Image
              src={product.image}
              alt={product.name ?? "product image"}
              width={700}
              height={400}
              className="w-full h-60 object-cover rounded-md"
            />
          </div>
        ) : (
          <div className="w-full h-60 flex items-center justify-center bg-gray-200 text-gray-400 rounded-md">
            Image
          </div>
        )}
      </Link>

      {/* Title and description centered */}
      <div className="text-center">
        <h3 className={`text-m font-semibold text-gray-900 ${openSans.className}`}>
          {product?.name ?? product?.title ?? "Unnamed product"}
        </h3>
      </div>

      {/* Price centered */}
      <div className={`mt-4 text-center ${openSans.className}`}>
        <div className="text-lg font-bold text-gray-900">
          R{Number(product?.price ?? 0).toFixed(2)}
          {product?.price && "/kg"}
        </div>
      </div>

      {/* Add to cart / qty controls (animated swap) */}
      <div className="mt-6">
        <div className="relative">
          <div className="h-[48px]">
            {/* Add to cart button (visible when qty === 0) */}
            <div
              aria-hidden={qty > 0}
              className={`absolute inset-0 transition-all duration-200 ease-in-out flex items-center ${
                qty > 0 ? "opacity-0 scale-95 pointer-events-none" : "opacity-100 scale-100"
              }`}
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

            {/* Qty controls (visible when qty > 0) */}
            <div
              aria-hidden={qty === 0}
              className={`absolute inset-0 transition-all duration-200 ease-in-out flex items-center justify-center ${
                qty === 0 ? "opacity-0 scale-95 pointer-events-none" : "opacity-100 scale-100"
              }`}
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
  );
};

export default ProductCard;



// // app/components/ProductCard.tsx
// "use client";

// import Link from "next/link";
// import Image from "next/image";
// import { FiShoppingCart } from "react-icons/fi";
// import { openSans } from "@/app/lib/fonts";
// import { useStore } from "@/app/lib/ZustandManager";

// /**
//  * Simple slugify for product names -> url-friendly
//  * - lowercase
//  * - strips non-word characters
//  * - collapses whitespace and multiple dashes
//  */
// function slugify(input?: string | null) {
//   if (!input) return "";
//   return String(input)
//     .toLowerCase()
//     .trim()
//     .replace(/[^\w\s-]/g, "") // remove non-word chars
//     .replace(/\s+/g, "-") // spaces -> dashes
//     .replace(/-+/g, "-"); // collapse multiple dashes
// }

// export const ProductCard = ({ product }: { product: any }) => {
//   const addItem = useStore((s: any) => s.addItem);

//   const addProductToLocalStorage = () => {
//     const item = {
//       id: product.id ?? undefined,
//       productId: String(product.id ?? product.sku ?? product.productId ?? ""),
//       name: product.name ?? "Unnamed product",
//       price: Number(product.price ?? 0),
//       quantity: 1,
//       meta: product.meta ?? {},
//       image: product.image ?? product.image_url ?? "",
//       weight: product.weight ?? product.unit ?? "",
//       description: product.description ?? "",
//     };

//     addItem(item);
//   };

//   // prefer product.name then title then id
//   const slugBase = product?.name ?? product?.title ?? product?.id ?? "";
//   const slug = slugify(slugBase);

//   return (
//     <div className="relative bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex flex-col">
//       {/* Image area -> link to product page */}
//       <Link
//         href={`/shop/${encodeURIComponent(slug)}`}
//         aria-label={`Open details for ${product?.name ?? "product"}`}
//         className="rounded-lg overflow-hidden bg-gray-50 flex items-center justify-center mb-4 block w-full"
//       >
//         {product?.image ? (
//           <div className="w-full">
//             <Image
//               src={product.image}
//               alt={product.name ?? "product image"}
//               width={700}
//               height={400}
//               className="w-full h-60 object-cover rounded-md"
//               // If external images are used, make sure domains are allowed in next.config.js
//             />
//           </div>
//         ) : (
//           <div className="w-full h-60 flex items-center justify-center bg-gray-200 text-gray-400 rounded-md">
//             Image
//           </div>
//         )}
//       </Link>

//       {/* Title and description centered */}
//       <div className="text-center">
//         <h3 className={`text-m font-semibold text-gray-900 ${openSans.className}`}>
//           {product?.name ?? product?.title ?? "Unnamed product"}
//         </h3>
//       </div>

//       {/* Price centered */}
//       <div className={`mt-4 text-center ${openSans.className}`}>
//         <div className="text-lg font-bold text-gray-900">
//           R{Number(product?.price ?? 0).toFixed(2)}
//           {product?.price && "/kg"}
//         </div>
//       </div>

//       {/* Add to cart button */}
//       <button
//         className="mt-6 flex items-center justify-center gap-2 w-full rounded-md bg-green-400 text-white py-3 text-sm font-medium hover:opacity-95"
//         aria-label={`Add ${product?.name ?? "product"} to cart`}
//         onClick={addProductToLocalStorage}
//         type="button"
//       >
//         <FiShoppingCart size={18} />
//         Add to cart
//       </button>
//     </div>
//   );
// };

// export default ProductCard;




// import React from 'react';
// import { FiShoppingCart, FiBookmark } from 'react-icons/fi';
// import Image from 'next/image';
// import { inter, openSans } from "@/app/lib/fonts";
// import { useStore } from "@/app/lib/ZustandManager";


// export const ProductCard = ({ product }) => {

//   const addItem = useStore((s) => s.addItem);

//   const addProductToLocalStorage = () => {
//     // map product -> store item shape
//     const item = {
//       // optional id: you can let zustand generate an id if you omit `id`
//       // but providing product.id makes it easier to correlate
//       id: product.id ?? undefined,
//       productId: String(product.id ?? product.sku ?? product.productId ?? ""),
//       name: product.name ?? "Unnamed product",
//       price: Number(product.price ?? 0),
//       quantity: 1,
//       meta: product.meta ?? {}, // e.g. {variant: 'red', size: 'L'}
//       image: product.image ?? "",
//       weight: product.weight ?? product.unit ?? "",
//       description: product.description ?? "",
//     };

//     addItem(item);
//     // optional UX: you could show a toast here or open the cart drawer
//     // e.g. toast.success(`${product.name} added to cart`);
//   };

// return (
//   <div className="relative bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex flex-col">
  


//     {/* Image area */}
//     <div className="overflow-hidden bg-gray-50 flex items-center justify-center h-60 mb-4">
//       {product.image ? (
//       <Image src={product.image} alt={product.name} className=" w-full h-full object-cover" height={400} width={700} />
//     ) : (
//     <div className="w-32 h-32 rounded-md bg-gray-200 flex items-center justify-center text-gray-400">Image</div>
//     )}
//     </div>


//     {/* Title and description centered */}
//     <div className="text-center">
//       <h3 className={`text-m font-semibold text-gray-900 ${openSans.className}`}>{product.name}</h3>
//     </div>


//     {/* Price centered */}
//     <div className={`mt-4 text-center ${openSans.className}`}>
//       <div className="text-lg font-bold text-gray-900">R{Number(product.price).toFixed(2)}/kg</div>
//     </div>


//     {/* Add to cart button (black) */}
//     <button
//       className="mt-6 flex items-center justify-center gap-2 w-full rounded-md bg-green-400 text-white py-3 text-sm font-medium hover:opacity-95"
//       aria-label={`Add ${product.name} to cart`}
//       onClick={addProductToLocalStorage}
//     >
//       <FiShoppingCart size={18} />
//       Add to cart
//     </button>
//   </div>
// );
// };