"use client";

import React, { useMemo, useState } from "react";
import { CheckoutItemCard } from "@/app/components/smaller components/CheckoutItemCard";
import { useStore } from "@/app/lib/ZustandManager"; // adjust path if needed
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toE164 } from "@/app/lib/actions/phone"; // path to phone helper
import { useRouter } from "next/navigation";

// shadcn form controls (adjust paths if your project places them elsewhere)
import {
  Field,
  FieldGroup,
  FieldSet,
  FieldLegend,
  FieldLabel,
  FieldContent,
  FieldDescription,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";

import { motion } from "framer-motion";

/**
 * pages/checkout.jsx
 * Mobile-first checkout page with a staggered entrance animation using framer-motion.
 * - Uses Zustand cart when present; falls back to initialItems/sample
 */

export default function CheckoutPage({ initialItems = null }) {
  // Example fallback items for UI preview if none provided
  const sample = [
    { id: "p1", name: "Bananarama - Ripe Bananas (1kg)", weight: "1 kg", price: 2.49, quantity: 2, image: "/products/bananas.jpg" },
    { id: "p2", name: "Oranges", weight: "700 g", price: 1.99, quantity: 1, image: "/products/oranges.jpg" },
    { id: "p3", name: "Blueberries", weight: "12 pack", price: 3.5, quantity: 1, image: "/products/blueberries.jpg" },
  ];

  // local state fallback (keeps prior preview behavior)
  const [itemsLocal, setItemsLocal] = useState(initialItems ?? []);

  // Zustand selectors / actions
  const storeItems = useStore((s) => s.cart);
  const removeItem = useStore((s) => s.removeItem);
  const updateItemQuantity = useStore((s) => s.updateItemQuantity);

  // Choose source of truth: prefer Zustand if it has items
  const items = (Array.isArray(storeItems) && storeItems.length > 0) ? storeItems : itemsLocal;

  // subtotal derived from the active items list
  const subtotal = useMemo(() => items.reduce((s, it) => s + (Number(it.price || 0) * (Number(it.quantity || 1) || 0)), 0), [items]);

  const [fulfillment, setFulfillment] = useState("collect"); // 'collect' | 'delivery'

  // form fields
  const [whatsapp, setWhatsapp] = useState("");
  const [altPhone, setAltPhone] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [saveAddress, setSaveAddress] = useState(true);

  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);
  const router = useRouter();
  const [name, setName] = useState(""); // NEW name field

  // Update quantity: prefer Zustand, otherwise update local state
  const onQtyChange = (id, qty) => {
    const safeQty = Math.max(1, Number(qty || 1));
    if (Array.isArray(storeItems) && storeItems.length > 0 && typeof updateItemQuantity === "function") {
      try {
        updateItemQuantity(id, safeQty);
      } catch (err) {
        console.error("updateItemQuantity error:", err);
      }
    } else {
      setItemsLocal((s) => s.map((it) => (it.id === id ? { ...it, quantity: safeQty } : it)));
    }
  };

  // Remove item: prefer Zustand, otherwise update local state
  const onRemove = (id) => {
    if (Array.isArray(storeItems) && storeItems.length > 0 && typeof removeItem === "function") {
      try {
        removeItem(id);
      } catch (err) {
        console.error("removeItem error:", err);
      }
    } else {
      setItemsLocal((s) => s.filter((it) => it.id !== id));
    }
  };

  const validateForm = () => {
    setError("");
    // very simple validation
    if (items.length === 0) {
      setError("Your cart is empty.");
      return false;
    }
    if (!whatsapp || whatsapp.replace(/\D/g, "").length < 7) {
      setError("Please enter a valid WhatsApp number.");
      return false;
    }
    if (fulfillment === "delivery") {
      if (!addressLine1 || !city || !postalCode) {
        setError("Please enter your shipping address (street, city and postal code).");
        return false;
      }
    }
    return true;
  };

  

  // framer-motion variants
  const container = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.06,
        delayChildren: 0.05,
      },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.32, ease: "easeOut" } },
  };

  const listItem = {
    hidden: { opacity: 0, y: 8, scale: 0.995 },
    visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.3 } },
  };


  async function createOrderServer(payload) {
  const res = await fetch("/api/orders/create", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body?.error || "Failed to create order");
  return body;
}

// onConfirm: used for main CTA (Pay online / Confirm & proceed to payment)
const onConfirm = async () => {
  if (!validateForm()) return;
  setProcessing(true);
  setError("");

  try {
    const payload = {
      fulfillment: fulfillment === "collect" ? "collect" : "delivery",
      online_payment: true, // main CTA => online payment
      name: name,
      whatsapp: toE164(whatsapp),
      altPhone: altPhone ? toE164(altPhone) : null,
      address: fulfillment === "delivery" ? { line1: addressLine1, line2: addressLine2, city, postalCode } : null,
      notes,
      items: items.map((it) => ({ productId: it.productId ?? it.id ?? it.product_id, quantity: it.quantity || 1 })),
    };

    const body = await createOrderServer(payload);
    // got created order; redirect
    const orderNumber = Number(body?.order?.id);
    // redirect to order details page (adjust path if you want)
    router.push(`/orders/${encodeURIComponent(orderNumber)}`);
  } catch (err: any) {
    console.error("create order error", err);
    setError(err?.message || "Failed to place order");
  } finally {
    setProcessing(false);
  }
};

// separate handler for Pay on collection (collection-specific)
const onPayOnCollection = async () => {
  if (fulfillment !== "collect") return setError("Pay on collection only available for pickup");
  if (!validateForm()) return;
  setProcessing(true);
  setError("");

  try {
    const payload = {
      fulfillment: "collect",
      online_payment: false,
      name,
      whatsapp: toE164(whatsapp),
      altPhone: altPhone ? toE164(altPhone) : null,
      address: null,
      notes,
      items: items.map((it) => ({ productId: it.productId ?? it.id ?? it.product_id, quantity: it.quantity || 1 })),
    };

    const body = await createOrderServer(payload);
    const orderNumber = body?.order?.id;
    router.push(`/orders/${encodeURIComponent(orderNumber)}`);
  } catch (err: any) {
    console.error("create order pay-on-collect error", err);
    setError(err?.message || "Failed to place order");
  } finally {
    setProcessing(false);
  }
};

  return (
    <motion.div
      className="min-h-screen bg-gray-50 text-gray-900 mt-10"
      variants={container}
      initial="hidden"
      animate="visible"
    >
      <main className="max-w-4xl mx-auto px-4 py-6">
        {/* header */}
        <motion.div variants={item} className="mb-2">
          <h1 className="text-2xl md:text-3xl font-semibold">Checkout</h1>
          <p className="text-sm text-gray-600 mt-2">Review your items and choose pickup or delivery. Large text and simple form for an easy checkout experience.</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* left: items list */}
          <motion.section variants={item} className="md:col-span-2 bg-white rounded-xl p-4 shadow-sm">
            <h2 className="text-lg font-semibold mb-3">Your items</h2>

            <motion.div
              variants={container}
              initial="hidden"
              animate="visible"
              className="space-y-4"
            >
              {items.length === 0 ? (
                <motion.div variants={listItem} className="py-12 text-center text-gray-500">Your cart is empty</motion.div>
              ) : (
                items.map((it) => (
                  <motion.div key={it.id} variants={listItem}>
                    <CheckoutItemCard item={it} onQtyChange={onQtyChange} onRemove={onRemove} />
                  </motion.div>
                ))
              )}
            </motion.div>

            {/* notes */}
            <motion.div variants={item} className="mt-6">
              <Field>
                <FieldLabel className="block text-sm font-medium mb-2">Additional notes (optional)</FieldLabel>
                <FieldContent>
                  <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Add any pickup/delivery notes" className="w-full rounded-md border px-3 py-2 text-base" rows={3} />
                </FieldContent>
                <FieldDescription />
              </Field>
            </motion.div>

            {/* mobile summary bar */}
            <motion.div variants={item} className="sticky bottom-0 left-0 right-0 md:hidden bg-white border-t mt-6 p-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-xs text-gray-600">Subtotal</div>
                <div className="text-lg font-semibold">{new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(subtotal)}</div>
              </div>
            </motion.div>
          </motion.section>

          {/* right: form + summary */}
          <motion.aside variants={item} className="md:col-span-1">
            <div className="bg-white rounded-xl p-4 shadow-sm sticky top-6">
              <h3 className="text-lg font-semibold mb-3">Fulfillment</h3>

              <motion.div variants={item}>
                <RadioGroup value={fulfillment} onValueChange={(v) => setFulfillment(v)} className="flex flex-col gap-3">
                  {/* Collect (In-store) */}
                  <label
                    htmlFor="fulfill-collect"
                    className={`w-full cursor-pointer text-left p-3 rounded-lg border flex items-center justify-between ${fulfillment === "collect" ? "border-emerald-600 bg-emerald-50" : "border-gray-200 bg-white"}`}
                  >
                    <div className="flex items-center gap-3">
                      <RadioGroupItem
                        value="collect"
                        id="fulfill-collect"
                        className="shrink-0 h-4 w-4 rounded-full border border-gray-300 checked:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-300"
                      />
                      <div>
                        <div className="font-semibold">Collect (In-store)</div>
                        <div className="text-sm text-gray-600">Pick up from the store — ready in ~30–60 mins</div>
                      </div>
                    </div>

                    <div className={`w-4 h-4 rounded-full ${fulfillment === "collect" ? "bg-emerald-600" : "bg-gray-200"}`} />
                  </label>

                  {/* Delivery */}
                  <label
                    htmlFor="fulfill-delivery"
                    className={`w-full cursor-pointer text-left p-3 rounded-lg border flex items-center justify-between ${fulfillment === "delivery" ? "border-emerald-600 bg-emerald-50" : "border-gray-200 bg-white"}`}
                  >
                    <div className="flex items-center gap-3">
                      <RadioGroupItem
                        value="delivery"
                        id="fulfill-delivery"
                        className="shrink-0 h-4 w-4 rounded-full border border-gray-300 checked:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-300"
                      />
                      <div>
                        <div className="font-semibold">Delivery</div>
                        <div className="text-sm text-gray-600">We deliver to your door — time depends on your area</div>
                      </div>
                    </div>

                    <div className={`w-4 h-4 rounded-full ${fulfillment === "delivery" ? "bg-emerald-600" : "bg-gray-200"}`} />
                  </label>
                </RadioGroup>
              </motion.div>

              <hr className="my-4" />

              {/* conditional form - WhatsApp + address */}
              <motion.div variants={item}>
                <Field>
                    <FieldLabel className="block text-sm font-medium mb-2">Your name</FieldLabel>
                    <FieldContent>
                      <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" />
                    </FieldContent>
                    <FieldDescription />
                </Field>
                <Field>
                  <FieldLabel className="block text-sm font-medium mb-2">WhatsApp number</FieldLabel>
                  <FieldContent>
                  <Input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value.replace(/[^\d+]/g, ""))} placeholder="067 123 4567" />
                  </FieldContent>
                  <FieldDescription />
                </Field>

                {fulfillment === "delivery" && (
                  <div className="mt-4 space-y-3">
                    <FieldSet>
                      <FieldLegend>Shipping address</FieldLegend>

                      <FieldGroup>
                        <Field>
                          <FieldLabel>Street & house number</FieldLabel>
                          <FieldContent>
                            <Input value={addressLine1} onChange={(e) => setAddressLine1(e.target.value)} placeholder="Street and house number" />
                          </FieldContent>
                        </Field>

                        <Field>
                          <FieldLabel>Suburb / Landmark (optional)</FieldLabel>
                          <FieldContent>
                            <Input value={addressLine2} onChange={(e) => setAddressLine2(e.target.value)} placeholder="Suburb / Landmark (optional)" />
                          </FieldContent>
                        </Field>

                        <div className="grid grid-cols-2 gap-2">
                          <Field>
                            <FieldLabel>City</FieldLabel>
                            <FieldContent>
                              <Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" />
                            </FieldContent>
                          </Field>

                          <Field>
                            <FieldLabel>Postal code</FieldLabel>
                            <FieldContent>
                              <Input value={postalCode} onChange={(e) => setPostalCode(e.target.value)} placeholder="Postal code" />
                            </FieldContent>
                          </Field>
                        </div>

                        <Field>
                          <FieldLabel>Phone (optional)</FieldLabel>
                          <FieldContent>
                            <Input value={altPhone} onChange={(e) => setAltPhone(e.target.value)} placeholder="Another phone if different" />
                          </FieldContent>
                        </Field>

                        <Field orientation="horizontal">
                          <FieldContent className="flex flex-row gap-2 items-center">
                            <Checkbox id="saveAddr" checked={saveAddress} onCheckedChange={(v) => setSaveAddress(!!v)} />
                            <FieldLabel htmlFor="saveAddr" className="text-sm text-gray-700">Save this address for next time</FieldLabel>
                          </FieldContent>
                          
                        </Field>
                      </FieldGroup>
                    </FieldSet>
                  </div>
                )}
              </motion.div>

              {/* errors */}
              {error && <motion.div variants={item} role="alert" className="mt-3 text-sm text-rose-600">{error}</motion.div>}

              {/* totals & confirm */}
              <motion.div variants={item} className="mt-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-sm text-gray-600">Subtotal</div>
                  <div className="text-base font-semibold">{new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(subtotal)}</div>
                </div>

                <Button onClick={onConfirm} disabled={processing} className="w-full rounded-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 font-semibold shadow">
                  {processing ? "Placing order…" : fulfillment === "collect" ? "Pay online" : "Confirm & proceed to payment"}
                </Button>

                {fulfillment === "collect" && (
                    <button
                      onClick={onPayOnCollection}
                      className="w-full rounded-full border border-gray-200 py-3 text-sm font-medium mt-3"
                    >
                      Pay on collection
                    </button>
                )}
              </motion.div>
            </div>
          </motion.aside>
        </div>
      </main>
    </motion.div>
  );
}












// "use client";

// import React, { useMemo, useState } from "react";
// import { CheckoutItemCard } from "@/app/components/smaller components/CheckoutItemCard";
// import { useStore } from "@/app/lib/ZustandManager"; // adjust path if needed
// import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

// /**
//  * pages/checkout.jsx
//  * Mobile-first checkout page (also looks great on desktop)
//  * - Uses Zustand cart when present; falls back to initialItems/sample
//  */

// export default function CheckoutPage({ initialItems = null }) {
//   // Example fallback items for UI preview if none provided
//   const sample = [
//     { id: "p1", name: "Bananarama - Ripe Bananas (1kg)", weight: "1 kg", price: 2.49, quantity: 2, image: "/products/bananas.jpg" },
//     { id: "p2", name: "Oranges", weight: "700 g", price: 1.99, quantity: 1, image: "/products/oranges.jpg" },
//     { id: "p3", name: "Blueberries", weight: "12 pack", price: 3.5, quantity: 1, image: "/products/blueberries.jpg" },
//   ];

//   // local state fallback (keeps prior preview behavior)
//   const [itemsLocal, setItemsLocal] = useState(initialItems ?? []);

//   // Zustand selectors / actions
//   const storeItems = useStore((s) => s.cart);
//   const removeItem = useStore((s) => s.removeItem);
//   const updateItemQuantity = useStore((s) => s.updateItemQuantity);

//   // Choose source of truth: prefer Zustand if it has items
//   const items = (Array.isArray(storeItems) && storeItems.length > 0) ? storeItems : itemsLocal;

//   // subtotal derived from the active items list
//   const subtotal = useMemo(() => items.reduce((s, it) => s + (Number(it.price || 0) * (Number(it.quantity || 1) || 0)), 0), [items]);

//   const [fulfillment, setFulfillment] = useState("collect"); // 'collect' | 'delivery'

//   // form fields
//   const [whatsapp, setWhatsapp] = useState("");
//   const [altPhone, setAltPhone] = useState("");
//   const [addressLine1, setAddressLine1] = useState("");
//   const [addressLine2, setAddressLine2] = useState("");
//   const [city, setCity] = useState("");
//   const [postalCode, setPostalCode] = useState("");
//   const [saveAddress, setSaveAddress] = useState(true);

//   const [notes, setNotes] = useState("");
//   const [error, setError] = useState("");
//   const [processing, setProcessing] = useState(false);

//   // Update quantity: prefer Zustand, otherwise update local state
//   const onQtyChange = (id, qty) => {
//     const safeQty = Math.max(1, Number(qty || 1));
//     if (Array.isArray(storeItems) && storeItems.length > 0 && typeof updateItemQuantity === "function") {
//       try {
//         updateItemQuantity(id, safeQty);
//       } catch (err) {
//         console.error("updateItemQuantity error:", err);
//       }
//     } else {
//       setItemsLocal((s) => s.map((it) => (it.id === id ? { ...it, quantity: safeQty } : it)));
//     }
//   };

//   // Remove item: prefer Zustand, otherwise update local state
//   const onRemove = (id) => {
//     if (Array.isArray(storeItems) && storeItems.length > 0 && typeof removeItem === "function") {
//       try {
//         removeItem(id);
//       } catch (err) {
//         console.error("removeItem error:", err);
//       }
//     } else {
//       setItemsLocal((s) => s.filter((it) => it.id !== id));
//     }
//   };

//   const validateForm = () => {
//     setError("");
//     // very simple validation
//     if (items.length === 0) {
//       setError("Your cart is empty.");
//       return false;
//     }
//     if (!whatsapp || whatsapp.replace(/\D/g, "").length < 7) {
//       setError("Please enter a valid WhatsApp number.");
//       return false;
//     }
//     if (fulfillment === "delivery") {
//       if (!addressLine1 || !city || !postalCode) {
//         setError("Please enter your shipping address (street, city and postal code).");
//         return false;
//       }
//     }
//     return true;
//   };

//   const onConfirm = async () => {
//     if (!validateForm()) return;
//     setProcessing(true);
//     // Simulate redirect to payment / order creation
//     setTimeout(() => {
//       setProcessing(false);
//       // For now show a success toast like feedback
//       alert(`Order placed — ${fulfillment === "collect" ? "Collect" : "Delivery"}. We will contact ${whatsapp}.`);
//       // In real app: call order API, then redirect to confirmation page
//     }, 1000);
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 text-gray-900 mt-10">
//       <main className="max-w-4xl mx-auto px-4 py-6">
//         <h1 className="text-2xl md:text-3xl font-semibold mb-2">Checkout</h1>
//         <p className="text-sm text-gray-600 mb-6">Review your items and choose pickup or delivery. Large text and simple form for an easy checkout experience.</p>

//         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//           {/* left: items list */}
//           <section className="md:col-span-2 bg-white rounded-xl p-4 shadow-sm">
//             <h2 className="text-lg font-semibold mb-3">Your items</h2>
//             <div className="space-y-4">
//               {items.length === 0 ? (
//                 <div className="py-12 text-center text-gray-500">Your cart is empty</div>
//               ) : (
//                 items.map((it) => (
//                   <CheckoutItemCard key={it.id} item={it} onQtyChange={onQtyChange} onRemove={onRemove} />
//                 ))
//               )}
//             </div>

//             {/* notes */}
//             <div className="mt-6">
//               <label className="block text-sm font-medium mb-2">Additional notes (optional)</label>
//               <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Add any pickup/delivery notes" className="w-full rounded-md border px-3 py-2 text-base" rows={3} />
//             </div>

//             {/* mobile summary bar */}
//             <div className="sticky bottom-0 left-0 right-0 md:hidden bg-white border-t mt-6 p-4 flex items-center justify-between gap-4">
//               <div>
//                 <div className="text-xs text-gray-600">Subtotal</div>
//                 <div className="text-lg font-semibold">{new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(subtotal)}</div>
//               </div>
//             </div>
//           </section>

//           {/* right: form + summary */}
//           <aside className="md:col-span-1">
//             <div className="bg-white rounded-xl p-4 shadow-sm sticky top-6">
//               <h3 className="text-lg font-semibold mb-3">Fulfillment</h3>

//               <RadioGroup value={fulfillment} onValueChange={(v) => setFulfillment(v)} className="flex flex-col gap-3">
//   {/* Collect (In-store) */}
//   <label
//     htmlFor="fulfill-collect"
//     className={`w-full cursor-pointer text-left p-3 rounded-lg border flex items-center justify-between ${
//       fulfillment === "collect" ? "border-emerald-600 bg-emerald-50" : "border-gray-200 bg-white"
//     }`}
//   >
//     <div className="flex items-center gap-3">
//       {/* Radio input (shadcn) */}
//       <RadioGroupItem
//         value="collect"
//         id="fulfill-collect"
//         className="shrink-0 h-4 w-4 rounded-full border border-gray-300 checked:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-300"
//       />
//       <div>
//         <div className="font-semibold">Collect (In-store)</div>
//         <div className="text-sm text-gray-600">Pick up from the store — ready in ~30–60 mins</div>
//       </div>
//     </div>

//     {/* visual indicator on the right — mirrors your original UI */}
//     <div className={`w-4 h-4 rounded-full ${fulfillment === "collect" ? "bg-emerald-600" : "bg-gray-200"}`} />
//   </label>

//   {/* Delivery */}
//   <label
//     htmlFor="fulfill-delivery"
//     className={`w-full cursor-pointer text-left p-3 rounded-lg border flex items-center justify-between ${
//       fulfillment === "delivery" ? "border-emerald-600 bg-emerald-50" : "border-gray-200 bg-white"
//     }`}
//   >
//     <div className="flex items-center gap-3">
//                   <RadioGroupItem
//                     value="delivery"
//                     id="fulfill-delivery"
//                     className="shrink-0 h-4 w-4 rounded-full border border-gray-300 checked:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-300"
//                   />
//                   <div>
//                     <div className="font-semibold">Delivery</div>
//                     <div className="text-sm text-gray-600">We deliver to your door — time depends on your area</div>
//                   </div>
//                 </div>

//                 <div className={`w-4 h-4 rounded-full ${fulfillment === "delivery" ? "bg-emerald-600" : "bg-gray-200"}`} />
//               </label>
//             </RadioGroup>

//               <hr className="my-4" />

//               {/* conditional form */}
//               <div>
//                 <label className="block text-sm font-medium mb-2">WhatsApp number</label>
//                 <input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="067 123 4567" className="w-full rounded-md border px-3 py-2 text-base" />
//               </div>

//               {fulfillment === "delivery" && (
//                 <div className="mt-4 space-y-3">
//                   <label className="block text-sm font-medium mb-2">Shipping address</label>
//                   <input value={addressLine1} onChange={(e) => setAddressLine1(e.target.value)} placeholder="Street and house number" className="w-full rounded-md border px-3 py-2 text-base" />
//                   <input value={addressLine2} onChange={(e) => setAddressLine2(e.target.value)} placeholder="Suburb / Landmark (optional)" className="w-full rounded-md border px-3 py-2 text-base" />
//                   <div className="grid grid-cols-2 gap-2">
//                     <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className="w-full rounded-md border px-3 py-2 text-base" />
//                     <input value={postalCode} onChange={(e) => setPostalCode(e.target.value)} placeholder="Postal code" className="w-full rounded-md border px-3 py-2 text-base" />
//                   </div>

//                   <div className="mt-2">
//                     <label className="block text-sm font-medium mb-1">Phone (optional)</label>
//                     <input value={altPhone} onChange={(e) => setAltPhone(e.target.value)} placeholder="Another phone if different" className="w-full rounded-md border px-3 py-2 text-base" />
//                   </div>

//                   <div className="flex items-center gap-2 mt-2">
//                     <input id="saveAddr" type="checkbox" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} className="w-4 h-4" />
//                     <label htmlFor="saveAddr" className="text-sm text-gray-700">Save this address for next time</label>
//                   </div>
//                 </div>
//               )}

//               {/* errors */}
//               {error && <div role="alert" className="mt-3 text-sm text-rose-600">{error}</div>}

//               {/* totals & confirm */}
//               <div className="mt-4">
//                 <div className="flex items-center justify-between mb-3">
//                   <div className="text-sm text-gray-600">Subtotal</div>
//                   <div className="text-base font-semibold">{new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(subtotal)}</div>
//                 </div>

//                 <button onClick={onConfirm} disabled={processing} className="w-full rounded-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 font-semibold shadow">
//                   {processing ? "Placing order…" : fulfillment === "collect" ? "Confirm & get pickup details" : "Confirm & proceed to payment"}
//                 </button>

//                 <button onClick={() => { /* optionally allow pay on collection */ }} className="w-full rounded-full border border-gray-200 py-3 text-sm font-medium mt-3">
//                   Pay on collection
//                 </button>
//               </div>

//             </div>
//           </aside>
//         </div>

//       </main>
//     </div>
//   );
// }














// // "use client";

// // import React, { useMemo, useState } from "react";
// // import { CheckoutItemCard } from "@/app/components/smaller components/CheckoutItemCard"

// // /**
// //  * pages/checkout.jsx
// //  * Mobile-first checkout page (also looks great on desktop)
// //  * - Extracted item card from CartDrawer (visual + qty controls + remove)
// //  * - Fulfillment choice: Collect vs Delivery
// //  * - Conditional form fields depending on the choice
// //  * - Order review and Confirm button
// //  *
// //  * Drop this file into `pages/checkout.jsx` (Pages Router) or adapt to app router.
// //  * Requires Tailwind CSS + react-icons (already used in your cart drawer).
// //  */



// // export default function CheckoutPage({ initialItems = null }) {
// //   // Example fallback items for UI preview if none provided
// //   const sample = [
// //     { id: "p1", name: "Bananarama - Ripe Bananas (1kg)", weight: "1 kg", price: 2.49, quantity: 2, image: "/products/bananas.jpg" },
// //     { id: "p2", name: "Oranges", weight: "700 g", price: 1.99, quantity: 1, image: "/products/oranges.jpg" },
// //     { id: "p3", name: "Blueberries", weight: "12 pack", price: 3.5, quantity: 1, image: "/products/blueberries.jpg" },
// //   ];

// //   const [items, setItems] = useState(initialItems ?? sample);

// //   const subtotal = useMemo(() => items.reduce((s, it) => s + (Number(it.price || 0) * (Number(it.quantity || 1) || 0)), 0), [items]);

// //   const [fulfillment, setFulfillment] = useState("collect"); // 'collect' | 'delivery'

// //   // form fields
// //   const [whatsapp, setWhatsapp] = useState("");
// //   const [altPhone, setAltPhone] = useState("");
// //   const [addressLine1, setAddressLine1] = useState("");
// //   const [addressLine2, setAddressLine2] = useState("");
// //   const [city, setCity] = useState("");
// //   const [postalCode, setPostalCode] = useState("");
// //   const [saveAddress, setSaveAddress] = useState(true);

// //   const [notes, setNotes] = useState("");
// //   const [error, setError] = useState("");
// //   const [processing, setProcessing] = useState(false);

// //   const onQtyChange = (id, qty) => {
// //     setItems((s) => s.map((it) => (it.id === id ? { ...it, quantity: qty } : it)));
// //   };

// //   const onRemove = (id) => {
// //     setItems((s) => s.filter((it) => it.id !== id));
// //   };

// //   const validateForm = () => {
// //     setError("");
// //     // very simple validation
// //     if (items.length === 0) {
// //       setError("Your cart is empty.");
// //       return false;
// //     }
// //     if (!whatsapp || whatsapp.replace(/\D/g, "").length < 7) {
// //       setError("Please enter a valid WhatsApp number.");
// //       return false;
// //     }
// //     if (fulfillment === "delivery") {
// //       if (!addressLine1 || !city || !postalCode) {
// //         setError("Please enter your shipping address (street, city and postal code).");
// //         return false;
// //       }
// //     }
// //     return true;
// //   };

// //   const onConfirm = async () => {
// //     if (!validateForm()) return;
// //     setProcessing(true);
// //     // Simulate redirect to payment / order creation
// //     setTimeout(() => {
// //       setProcessing(false);
// //       // For now show a success toast like feedback
// //       alert(`Order placed — ${fulfillment === "collect" ? "Collect" : "Delivery"}. We will contact ${whatsapp}.`);
// //       // In real app: call order API, then redirect to confirmation page
// //     }, 1000);
// //   };

// //   return (
// //     <div className="min-h-screen bg-gray-50 text-gray-900">
// //       <main className="max-w-4xl mx-auto px-4 py-6">
// //         <h1 className="text-2xl md:text-3xl font-semibold mb-2">Checkout</h1>
// //         <p className="text-sm text-gray-600 mb-6">Review your items and choose pickup or delivery. Large text and simple form for an easy checkout experience.</p>

// //         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
// //           {/* left: items list */}
// //           <section className="md:col-span-2 bg-white rounded-xl p-4 shadow-sm">
// //             <h2 className="text-lg font-semibold mb-3">Your items</h2>
// //             <div className="space-y-4">
// //               {items.length === 0 ? (
// //                 <div className="py-12 text-center text-gray-500">Your cart is empty</div>
// //               ) : (
// //                 items.map((it) => (
// //                   <CheckoutItemCard key={it.id} item={it} onQtyChange={onQtyChange} onRemove={onRemove} />
// //                 ))
// //               )}
// //             </div>

// //             {/* notes */}
// //             <div className="mt-6">
// //               <label className="block text-sm font-medium mb-2">Additional notes (optional)</label>
// //               <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Add any pickup/delivery notes" className="w-full rounded-md border px-3 py-2 text-base" rows={3} />
// //             </div>

// //             {/* mobile summary bar */}
// //             <div className="sticky bottom-0 left-0 right-0 md:hidden bg-white border-t mt-6 p-4 flex items-center justify-between gap-4">
// //               <div>
// //                 <div className="text-xs text-gray-600">Subtotal</div>
// //                 <div className="text-lg font-semibold">{new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(subtotal)}</div>
// //               </div>
// //             </div>
// //           </section>

// //           {/* right: form + summary */}
// //           <aside className="md:col-span-1">
// //             <div className="bg-white rounded-xl p-4 shadow-sm sticky top-6">
// //               <h3 className="text-lg font-semibold mb-3">Fulfillment</h3>

// //               <div className="flex flex-col gap-3">
// //                 <button onClick={() => setFulfillment("collect")} className={`w-full text-left p-3 rounded-lg border ${fulfillment === "collect" ? "border-emerald-600 bg-emerald-50" : "border-gray-200 bg-white"}`}>
// //                   <div className="flex items-center justify-between">
// //                     <div>
// //                       <div className="font-semibold">Collect (In-store)</div>
// //                       <div className="text-sm text-gray-600">Pick up from the store — ready in ~30–60 mins</div>
// //                     </div>
// //                     <div className={`w-4 h-4 rounded-full ${fulfillment === "collect" ? "bg-emerald-600" : "bg-gray-200"}`} />
// //                   </div>
// //                 </button>

// //                 <button onClick={() => setFulfillment("delivery")} className={`w-full text-left p-3 rounded-lg border ${fulfillment === "delivery" ? "border-emerald-600 bg-emerald-50" : "border-gray-200 bg-white"}`}>
// //                   <div className="flex items-center justify-between">
// //                     <div>
// //                       <div className="font-semibold">Delivery</div>
// //                       <div className="text-sm text-gray-600">We deliver to your door — time depends on your area</div>
// //                     </div>
// //                     <div className={`w-4 h-4 rounded-full ${fulfillment === "delivery" ? "bg-emerald-600" : "bg-gray-200"}`} />
// //                   </div>
// //                 </button>
// //               </div>

// //               <hr className="my-4" />

// //               {/* conditional form */}
// //               <div>
// //                 <label className="block text-sm font-medium mb-2">WhatsApp number</label>
// //                 <input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="067 123 4567" className="w-full rounded-md border px-3 py-2 text-base" />
// //               </div>

// //               {fulfillment === "delivery" && (
// //                 <div className="mt-4 space-y-3">
// //                   <label className="block text-sm font-medium mb-2">Shipping address</label>
// //                   <input value={addressLine1} onChange={(e) => setAddressLine1(e.target.value)} placeholder="Street and house number" className="w-full rounded-md border px-3 py-2 text-base" />
// //                   <input value={addressLine2} onChange={(e) => setAddressLine2(e.target.value)} placeholder="Suburb / Landmark (optional)" className="w-full rounded-md border px-3 py-2 text-base" />
// //                   <div className="grid grid-cols-2 gap-2">
// //                     <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className="w-full rounded-md border px-3 py-2 text-base" />
// //                     <input value={postalCode} onChange={(e) => setPostalCode(e.target.value)} placeholder="Postal code" className="w-full rounded-md border px-3 py-2 text-base" />
// //                   </div>

// //                   <div className="mt-2">
// //                     <label className="block text-sm font-medium mb-1">Phone (optional)</label>
// //                     <input value={altPhone} onChange={(e) => setAltPhone(e.target.value)} placeholder="Another phone if different" className="w-full rounded-md border px-3 py-2 text-base" />
// //                   </div>

// //                   <div className="flex items-center gap-2 mt-2">
// //                     <input id="saveAddr" type="checkbox" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} className="w-4 h-4" />
// //                     <label htmlFor="saveAddr" className="text-sm text-gray-700">Save this address for next time</label>
// //                   </div>
// //                 </div>
// //               )}

// //               {/* errors */}
// //               {error && <div role="alert" className="mt-3 text-sm text-rose-600">{error}</div>}

// //               {/* totals & confirm */}
// //               <div className="mt-4">
// //                 <div className="flex items-center justify-between mb-3">
// //                   <div className="text-sm text-gray-600">Subtotal</div>
// //                   <div className="text-base font-semibold">{new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(subtotal)}</div>
// //                 </div>

// //                 <button onClick={onConfirm} disabled={processing} className="w-full rounded-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 font-semibold shadow">
// //                   {processing ? "Placing order…" : fulfillment === "collect" ? "Confirm & get pickup details" : "Confirm & proceed to payment"}
// //                 </button>

// //                 <button onClick={() => { /* optionally allow pay on collection */ }} className="w-full rounded-full border border-gray-200 py-3 text-sm font-medium mt-3">
// //                   Pay on collection
// //                 </button>
// //               </div>

// //             </div>
// //           </aside>
// //         </div>

// //       </main>
// //     </div>
// //   );
// // }
