// components/ProfilePage.jsx
"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import { FiPackage, FiMapPin, FiEdit2, FiPlus, FiTrash2 } from "react-icons/fi";
import { useStore } from "@/app/lib/ZustandManager"; // <--- your zustand hook

export default function ProfilePageSimpleDropdowns() {
  // read user and store action
  const user = useStore((s) => s.user) ?? { name: "Guest", avatarUrl: "" };
  const logOut = useStore((s) => s.logOut) ?? (() => {});
  const storeAddAddress = useStore((s) => s.addAddress); // your function to call

  const initial = (user?.name || "G").trim()[0]?.toUpperCase() ?? "G";

  // local UI state
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [addressesOpen, setAddressesOpen] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);

  const [addresses, setAddresses] = useState([]); // local copy for immediate UI feedback

  // form fields
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [postal, setPostal] = useState("");
  const [phone, setPhone] = useState("");
  const [formError, setFormError] = useState("");

  const onToggleKey = (e, toggler) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggler((v) => !v);
    }
  };

  const resetForm = () => {
    setLine1("");
    setLine2("");
    setCity("");
    setPostal("");
    setPhone("");
    setFormError("");
  };

  // called when the user confirms adding an address
  const handleAddAddress = (e) => {
    e?.stopPropagation?.();

    // Basic validation
    if (!line1.trim() || !city.trim() || !postal.trim()) {
      setFormError("Street, city and postal code are required.");
      return;
    }

    const addressObj = {
      // keep keys expected by your zustand function:
      id: Date.now().toString(),
      line1: line1.trim(),
      line2: line2.trim(),
      city: city.trim(),
      postalCode: postal.trim(), // note: store expects postalCode
      country: "", // optionally add a field in the form to set this
      phone: phone.trim() || user?.phone || null,
    };

    // call the zustand action if available
    try {
      if (typeof storeAddAddress === "function") {
        storeAddAddress(addressObj);
      }
    } catch (err) {
      // store may throw — still keep UI responsive
      console.error("store addAddress error:", err);
    }

    // update local UI immediately
    setAddresses((s) => [addressObj, ...s]);
    resetForm();
    setShowAddressForm(false);
    setAddressesOpen(true);
  };

  const removeAddressLocal = (id) => {
    // NOTE: if you want to remove from zustand as well, call the corresponding store fn (not provided)
    setAddresses((s) => s.filter((a) => a.id !== id));
  };

  const palette = useMemo(
    () => ({
      start: "#10b98155",
      end: "#f59e0b55",
    }),
    []
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6 flex justify-center">
      <div className="w-full max-w-4xl">
        <div className="relative rounded-2xl overflow-hidden shadow-xl">
          <div
            className="h-40 sm:h-48 w-full"
            style={{
              backgroundImage: `linear-gradient(120deg, ${palette.start}, ${palette.end})`,
            }}
          />

          <div className="bg-white rounded-b-2xl -mt-6 px-6 pb-6 shadow-sm">
            <div className="relative flex items-start gap-6">
              <div className="relative -mt-12">
                <div className="w-28 h-28 rounded-full border-4 border-white shadow-xl overflow-hidden bg-gray-100">
                  {user?.avatarUrl ? (
                    <Image src={user.avatarUrl} alt={user?.name || "User"} width={112} height={112} />
                  ) : (
                    <div className="w-full h-full bg-emerald-600 text-white flex items-center justify-center text-2xl font-semibold">
                      {initial}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex-1">
                <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-gray-900 leading-tight">
                  {user?.name ?? "Guest"}
                </h1>

                <div className="mt-3 flex gap-3">
                  <button className="inline-flex items-center gap-2 px-3 py-1.5 h-9 rounded-full bg-slate-900 text-white text-sm font-medium shadow hover:opacity-95 transition">
                    <FiEdit2 size={16} />
                    Edit profile
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-6 border-t border-gray-100" />

            <div className="mt-6 grid gap-4">
              {/* ORDERS */}
              <div>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setOrdersOpen((v) => !v)}
                  onKeyDown={(e) => onToggleKey(e, setOrdersOpen)}
                  aria-expanded={ordersOpen}
                  className="w-full cursor-pointer text-left bg-white rounded-xl border border-gray-100 shadow-sm px-4 py-4 flex items-center justify-between gap-4 hover:shadow-md transition"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center text-2xl text-gray-700">
                      <FiPackage />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-900">Your orders</div>
                      <div className="text-xs text-gray-500 mt-1">Track, view or return orders</div>
                    </div>
                  </div>
                  <div className="text-gray-400">{ordersOpen ? "Close" : "Open"}</div>
                </div>

                {ordersOpen && (
                  <div className="mt-3">
                    <div className="bg-white rounded-md border border-gray-100 p-4 shadow-sm">
                      <div className="text-sm text-gray-600">You have no orders yet.</div>

                      <div className="mt-4">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setAddressesOpen(true);
                            setShowAddressForm(true);
                          }}
                          className="w-full rounded-md border-2 border-dashed border-gray-300 px-3 py-2 text-sm text-gray-700 bg-white hover:bg-gray-50 transition flex items-center justify-center gap-2"
                        >
                          <FiPlus /> Add delivery address
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* ADDRESSES */}
              <div>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setAddressesOpen((v) => !v)}
                  onKeyDown={(e) => onToggleKey(e, setAddressesOpen)}
                  aria-expanded={addressesOpen}
                  className="w-full cursor-pointer text-left bg-white rounded-xl border border-gray-100 shadow-sm px-4 py-4 flex items-center justify-between gap-4 hover:shadow-md transition"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center text-2xl text-gray-700">
                      <FiMapPin />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-900">Delivery addresses</div>
                      <div className="text-xs text-gray-500 mt-1">
                        {addresses.length === 0 ? "No saved addresses" : `${addresses.length} saved`}
                      </div>
                    </div>
                  </div>
                  <div className="text-gray-400">{addressesOpen ? "Close" : "Open"}</div>
                </div>

                {addressesOpen && (
                  <div className="mt-3 space-y-4">
                    <div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowAddressForm((s) => !s);
                        }}
                        className="w-full rounded-md border-2 border-dashed border-gray-300 px-3 py-2 text-sm text-gray-700 bg-white hover:bg-gray-50 transition flex items-center justify-center gap-2"
                      >
                        <FiPlus /> Add a new address
                      </button>
                    </div>

                    {showAddressForm && (
                      <div className="bg-white border border-gray-100 rounded-lg p-4 shadow-sm">
                        <div className="grid gap-3">
                          <label className="text-xs font-medium">Street & house number *</label>
                          <input
                            className="w-full rounded-md border px-3 py-2"
                            value={line1}
                            onChange={(e) => setLine1(e.target.value)}
                            placeholder="123 Acme St"
                          />

                          <label className="text-xs font-medium">Suburb / Landmark (optional)</label>
                          <input
                            className="w-full rounded-md border px-3 py-2"
                            value={line2}
                            onChange={(e) => setLine2(e.target.value)}
                            placeholder="Landmark (optional)"
                          />

                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="text-xs font-medium">City *</label>
                              <input
                                className="w-full rounded-md border px-3 py-2"
                                value={city}
                                onChange={(e) => setCity(e.target.value)}
                                placeholder="City"
                              />
                            </div>
                            <div>
                              <label className="text-xs font-medium">Postal code *</label>
                              <input
                                className="w-full rounded-md border px-3 py-2"
                                value={postal}
                                onChange={(e) => setPostal(e.target.value)}
                                placeholder="Postal code"
                              />
                            </div>
                          </div>

                          <label className="text-xs font-medium">Phone (optional)</label>
                          <input
                            className="w-full rounded-md border px-3 py-2"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="067 123 4567"
                          />

                          {formError && <div className="text-sm text-rose-600">{formError}</div>}

                          <div className="flex gap-2 mt-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAddAddress(e);
                              }}
                              className="rounded-md bg-emerald-600 text-white px-4 py-2"
                            >
                              Add address
                            </button>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setShowAddressForm(false);
                                resetForm();
                              }}
                              className="rounded-md border px-4 py-2"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* address list */}
                    {addresses.length === 0 ? (
                      <div className="text-sm text-gray-600">No addresses yet. Add one to speed up checkout.</div>
                    ) : (
                      <div className="space-y-3">
                        {addresses.map((a) => (
                          <div key={a.id} className="rounded-lg border border-gray-100 bg-white p-3 shadow-sm flex items-start justify-between gap-3">
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {a.line1}
                                {a.line2 ? `, ${a.line2}` : ""}
                              </div>
                              <div className="text-xs text-gray-500 mt-1">
                                {a.city} • {a.postalCode ?? a.postal}
                              </div>
                              {a.phone && <div className="text-xs text-gray-500 mt-1">Phone: {a.phone}</div>}
                            </div>

                            <div className="flex flex-col items-end gap-2">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeAddressLocal(a.id);
                                }}
                                className="text-sm text-rose-600 rounded-md px-3 py-1 border border-rose-100 hover:bg-rose-50 transition"
                                aria-label="Remove address"
                              >
                                <FiTrash2 /> Remove
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => {
                  /* optional regenerate */
                }}
                className="text-xs px-3 py-2 rounded-full bg-white border border-gray-100 shadow-sm hover:shadow-md transition"
              >
                Regenerate
              </button>

              <button
                onClick={() => {
                  logOut?.();
                }}
                className="text-xs text-rose-600 px-3 py-2 rounded-full bg-white border border-gray-100 shadow-sm hover:shadow-md transition"
              >
                Log out
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}





// // components/ProfilePage.jsx
// "use client";
// import React, { useEffect, useMemo, useRef, useState } from "react";
// import Image from "next/image";
// import { useStore } from "@/app/lib/ZustandManager";
// import { redirect } from "next/navigation";

// import {
//   FiChevronRight,
//   FiEdit2,
//   FiPackage,
//   FiMapPin,
// } from "react-icons/fi";
// import {
//   AlertDialog,
//   AlertDialogTrigger,
//   AlertDialogContent,
//   AlertDialogHeader,
//   AlertDialogTitle,
//   AlertDialogDescription,
//   AlertDialogFooter,
//   AlertDialogCancel,
//   AlertDialogAction,
// } from "@/components/ui/alert-dialog";

// import { FiLogOut } from "react-icons/fi";

// // Animated gradient component (adjust import path if needed)
// import { BackgroundGradientAnimation } from "@/components/ui/background-gradient-animation";
// import { inter } from "@/app/lib/fonts";
// /**
//  * ProfilePage - uses BackgroundGradientAnimation with seeded colors
//  */
// export default function ProfilePage() {
//   const [seed, setSeed] = useState(() => Date.now());
//   const [uploadedPreview, setUploadedPreview] = useState(null);
//   const fileInputRef = useRef(null);
//   const logOut = useStore((s) => s.logOut);
//   const user = useStore((s) => s.user);

//   // parallax coords 0..1
//   const [px, setPx] = useState(0.5);
//   const [py, setPy] = useState(0.5);
//   const rafRef = useRef(null);
//   const bannerRef = useRef(null);

//   // convert HSL to RGB integers (0..255)
//   const hslToRgb = (h, s, l) => {
//     // h in [0,360), s,l in [0,1]
//     h = ((h % 360) + 360) % 360;
//     s = Math.min(Math.max(s, 0), 1);
//     l = Math.min(Math.max(l, 0), 1);
//     const c = (1 - Math.abs(2 * l - 1)) * s;
//     const hh = h / 60;
//     const x = c * (1 - Math.abs((hh % 2) - 1));
//     let r1 = 0, g1 = 0, b1 = 0;
//     if (hh >= 0 && hh < 1) [r1, g1, b1] = [c, x, 0];
//     else if (hh >= 1 && hh < 2) [r1, g1, b1] = [x, c, 0];
//     else if (hh >= 2 && hh < 3) [r1, g1, b1] = [0, c, x];
//     else if (hh >= 3 && hh < 4) [r1, g1, b1] = [0, x, c];
//     else if (hh >= 4 && hh < 5) [r1, g1, b1] = [x, 0, c];
//     else [r1, g1, b1] = [c, 0, x];
//     const m = l - c / 2;
//     const r = Math.round((r1 + m) * 255);
//     const g = Math.round((g1 + m) * 255);
//     const b = Math.round((b1 + m) * 255);
//     return [r, g, b];
//   };

//   // derive a palette of RGB strings from seed (memoized)
//   const palette = useMemo(() => {
//     // seeded LCG same pattern as your earlier code
//     let v = Number(seed) || Date.now();
//     const rand = (n = 360) => {
//       v = (v * 1664525 + 1013904223) % 4294967296;
//       return v % n;
//     };

//     // base hue and spread
//     const base = rand(360);
//     // produce five hues spaced in a pleasing way (vary saturation/lightness slightly)
//     const hues = [
//       base,
//       (base + 28) % 360,
//       (base + 80) % 360,
//       (base + 140) % 360,
//       (base + 200) % 360,
//     ];

//     // Make subtle variation in saturation/lightness per color
//     const colors = hues.map((h, i) => {
//       // vary s and l a little
//       const s = 0.65 + ((rand(20) - 10) / 100); // ~0.55 - 0.75
//       const l = 0.45 + ((i % 2 === 0 ? 6 : -6) / 100); // alternate a bit
//       const [r, g, b] = hslToRgb(h, Math.min(Math.max(s, 0), 1), Math.min(Math.max(l, 0), 1));
//       return `${r}, ${g}, ${b}`;
//     });

//     // pointer color — choose a contrasting hue (shifted from base)
//     const [pr, pg, pb] = hslToRgb((base + 120) % 360, 0.75, 0.5);
//     const pointer = `${pr}, ${pg}, ${pb}`;

//     // gradient background start/end for subtle framing
//     const start = `rgba(${hslToRgb((base + 10) % 360, 0.95, 0.08).join(", ")})`;
//     const end = `rgba(${hslToRgb((base + 200) % 360, 0.95, 0.05).join(", ")})`;

//     return {
//       firstColor: colors[0],
//       secondColor: colors[1],
//       thirdColor: colors[2],
//       fourthColor: colors[3],
//       fifthColor: colors[4],
//       pointerColor: pointer,
//       gradientBackgroundStart: start,
//       gradientBackgroundEnd: end,
//     };
//   }, [seed]);

//   // parallax pointer tracking
//   useEffect(() => {
//     const el = bannerRef.current;
//     if (!el) return;

//     let lastX = 0;
//     let lastY = 0;

//     const onPointer = (e) => {
//       const rect = el.getBoundingClientRect();
//       const x = Math.min(Math.max(0, e.clientX - rect.left), rect.width);
//       const y = Math.min(Math.max(0, e.clientY - rect.top), rect.height);
//       lastX = x / (rect.width || 1);
//       lastY = y / (rect.height || 1);

//       if (rafRef.current) return;
//       rafRef.current = requestAnimationFrame(() => {
//         setPx((p) => p + (lastX - p) * 0.12);
//         setPy((p) => p + (lastY - p) * 0.12);
//         rafRef.current = null;
//       });
//     };

//     el.addEventListener("pointermove", onPointer);
//     el.addEventListener("pointerenter", onPointer);
//     el.addEventListener("pointerleave", () => {
//       setPx(0.5);
//       setPy(0.5);
//     });

//     return () => {
//       el.removeEventListener("pointermove", onPointer);
//       el.removeEventListener("pointerenter", onPointer);
//       el.removeEventListener("pointerleave", () => {});
//       if (rafRef.current) cancelAnimationFrame(rafRef.current);
//     };
//   }, []);

//   // subtle idle movement on touch devices
//   useEffect(() => {
//     let t = 0;
//     let raf = null;
//     const animate = () => {
//       t += 0.016;
//       setPx(0.5 + Math.sin(t * 0.5) * 0.012);
//       setPy(0.5 + Math.cos(t * 0.35) * 0.008);
//       raf = requestAnimationFrame(animate);
//     };
//     raf = requestAnimationFrame(animate);
//     return () => cancelAnimationFrame(raf);
//   }, []);

//   const bgPosition = `${Math.round(px * 100)}% ${Math.round(py * 100)}%`;

//   const initial = (user?.name || "G").trim()[0]?.toUpperCase() ?? "G";

//   // avatar upload preview
//   const onFileChange = (e) => {
//     const f = e.target.files?.[0];
//     if (!f) return;
//     const url = URL.createObjectURL(f);
//     if (uploadedPreview) URL.revokeObjectURL(uploadedPreview);
//     setUploadedPreview(url);
//   };
//   const openFilePicker = () => fileInputRef.current?.click();
//   const removeUploaded = () => {
//     if (uploadedPreview) {
//       URL.revokeObjectURL(uploadedPreview);
//       setUploadedPreview(null);
//       if (fileInputRef.current) fileInputRef.current.value = "";
//     }
//   };

//   const menu = [
//     { title: "Your orders", subtitle: "Track, view or return orders", icon: <FiPackage /> },
//     { title: "Add Delivery Addresses", subtitle: "Manage your addresses", icon: <FiMapPin /> },
//   ];

//   const aceternityProps = {
//     gradientBackgroundStart: "rgb(34,197,94)", // green
//     gradientBackgroundEnd: "rgb(245,158,11)", // orange
//     firstColor: "34, 197, 94", // green
//     secondColor: "245, 158, 11", // orange
//     size: "120%",
//     blendingValue: "hard-light",
//     interactive: true,
    
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 p-6 flex justify-center">
//       <div className="w-full max-w-4xl">
//         <div className="relative rounded-2xl overflow-hidden shadow-xl">
//           {/* Banner wrapper (keeps bannerRef for pointer events) */}
//           <div
//             ref={bannerRef}
//             className="h-40 sm:h-48 w-full relative overflow-hidden"
//             aria-hidden
//             style={{
//               backgroundPosition: bgPosition,
//             }}
//           >
//             {/* Animated gradient — we pass the generated palette here */}
//             <BackgroundGradientAnimation
              
//               {...aceternityProps}
//             >
              

//               </BackgroundGradientAnimation >
//             {/* subtle overlay for contrast */}
//             <div className="absolute z-50 inset-0 flex justify-center items-start text-white font-bold px-4 pointer-events-none text-center">
//                 <p className="text-[20px] leading-tight bg-clip-text text-transparent drop-shadow-2xl bg-gradient-to-b from-white/80 to-white/50 mt-20">
//                   {user?.name ?? "Guest"}
//                 </p>
//               </div>
//           </div>

//           {/* White card under banner */}
//           <div className="bg-white rounded-b-2xl -mt-6 px-6 pb-6 shadow-sm">
//             <div className="relative flex items-start gap-6">
//               {/* Avatar column */}
//               <div className="relative -mt-12">
//                 <div className="w-28 h-28 rounded-full border-4 border-white shadow-xl overflow-hidden bg-gray-100">
//                   {uploadedPreview ? (
//                     <img src={uploadedPreview} alt={user?.fullName} className="w-full h-full object-cover" />
//                   ) : user?.avatarUrl ? (
//                     <Image
//                       src={user.avatarUrl}
//                       alt={user?.fullName}
//                       width={112}
//                       height={112}
//                       className="object-cover"
//                       loading="lazy"
//                     />
//                   ) : (
//                     <div className="w-full h-full bg-emerald-600 text-white flex items-center justify-center text-2xl font-semibold">
//                       {initial}
//                     </div>
//                   )}
//                 </div>
//               </div>

//               {/* Name & meta */}
//               <div className="flex-1">
                

//                 <div className="mt-4 flex flex-col gap-3 column">
//                   <h1 className={`${inter.className} mt-2 text-2xl sm:text-3xl font-extrabold text-gray-900 leading-tight`}>
                  
//                 </h1>
//                   <button
//                     type="button"
//                     aria-label="Edit profile"
//                     className="inline-flex w-30 items-center gap-2 px-3 py-1.5 h-9 rounded-full bg-slate-900 text-white text-sm font-medium shadow hover:opacity-95 transition whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900/30"
//                   >
//                     <FiEdit2 size={16} aria-hidden="true" />
//                     <span>Edit profile</span>
//                   </button>
//                 </div>
//               </div>
//             </div>

//             <div className="mt-6 border-t border-gray-100" />

//             <div className="mt-6 grid gap-4">
//               {menu.map((m) => (
//                 <button
//                   key={m.title}
//                   type="button"
//                   className="w-full text-left bg-white rounded-xl border border-gray-100 shadow-sm px-4 py-4 flex items-center justify-between gap-4 hover:shadow-md transition"
//                 >
//                   <div className="flex items-center gap-4">
//                     <div className="w-12 h-12 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center text-2xl text-gray-700">
//                       {m.icon}
//                     </div>
//                     <div>
//                       <div className="text-sm font-medium text-gray-900">{m.title}</div>
//                       <div className="text-xs text-gray-500 mt-1">{m.subtitle}</div>
//                     </div>
//                   </div>

//                   <div className="text-gray-400">
//                     <FiChevronRight size={18} />
//                   </div>
//                 </button>
//               ))}
//             </div>
//           </div>
//         </div>

//         {/* regenerate & logout */}
//         <div className="mt-6 flex justify-end items-center gap-3">
//           <button
//             onClick={() => setSeed(Date.now())}
//             className="text-xs px-3 py-2 rounded-full bg-white border border-gray-100 shadow-sm hover:shadow-md transition"
//             aria-label="Regenerate banner"
//             title="Regenerate palette"
//           >
//             <Image src={"/wand_stars.png"} height={20} width={20} alt="regenrate banner" />
//           </button>

//           <AlertDialog>
//             <AlertDialogTrigger asChild>
//               <button
//                 aria-label="Log out"
//                 className="text-xs text-rose-600 px-3 py-2 rounded-full bg-white border border-gray-100 shadow-sm hover:shadow-md transition flex items-center gap-2"
//               >
//                 <FiLogOut className="w-4 h-4" aria-hidden />
//                 <span>Log Out</span>
//               </button>
//             </AlertDialogTrigger>

//             <AlertDialogContent>
//               <AlertDialogHeader>
//                 <AlertDialogTitle className="text-lg">Confirm log out</AlertDialogTitle>
//                 <AlertDialogDescription className="text-lg">Are you sure you want to log out?</AlertDialogDescription>
//               </AlertDialogHeader>

//               <AlertDialogFooter>
//                 <AlertDialogCancel asChild>
//                   <button>No</button>
//                 </AlertDialogCancel>

//                 <AlertDialogAction asChild>
//                   <button
//                     onClick={() => {
//                       logOut();
//                       redirect("/");
//                     }}
//                     className="bg-rose-600 hover:bg-rose-700 text-white text-lg px-4 py-2 rounded-md"
//                   >
//                     Yes
//                   </button>
//                 </AlertDialogAction>
//               </AlertDialogFooter>
//             </AlertDialogContent>
//           </AlertDialog>
//         </div>
//       </div>
//     </div>
//   );
// }













// // components/ProfilePage.jsx
// "use client";
// import React, { useEffect, useMemo, useRef, useState } from "react";
// import Image from "next/image";
// import { useStore } from "@/app/lib/ZustandManager";
// import { redirect } from "next/navigation";

// import {
//   FiChevronRight,
//   FiEdit2,
//   FiSettings,
//   FiPackage,
//   FiMessageSquare,
//   FiMapPin,
//   FiCreditCard,
//   FiCamera,
//   FiTrash2,
// } from "react-icons/fi";
// import { useRouter } from "next/navigation";
// import {
//   AlertDialog,
//   AlertDialogTrigger,
//   AlertDialogContent,
//   AlertDialogHeader,
//   AlertDialogTitle,
//   AlertDialogDescription,
//   AlertDialogFooter,
//   AlertDialogCancel,
//   AlertDialogAction,
// } from "@/components/ui/alert-dialog"; // adjust path if needed

// import { FiLogOut } from "react-icons/fi";

// /**
//  * ProfilePage - refined card layout to match the provided design
//  *
//  * Props:
//  *  - user: { fullName, role, location, avatarUrl }
//  *
//  * Notes:
//  * - keeps gradient banner with parallax
//  * - next/image used when user.avatarUrl is present (add domain in next.config.js if external)
//  * - avatar upload preview works client-side (no server upload)
//  */
// export default function ProfilePage({
//   // user = {
//   //   fullName: "Emma Smith",
//   //   role: "Software Engineer",
//   //   location: "Los Angeles, California",
//   //   avatarUrl: "",
//   // },
// }) {
//   const [seed, setSeed] = useState(() => Date.now());
//   const [uploadedPreview, setUploadedPreview] = useState(null);
//   const fileInputRef = useRef(null);
//   const logOut = useStore((s) => s.logOut);
//   const user = useStore((s) => s.user);
  

//   // parallax coords 0..1
//   const [px, setPx] = useState(0.5);
//   const [py, setPy] = useState(0.5);
//   const rafRef = useRef(null);
//   const bannerRef = useRef(null);

//   // gradient generation (harmonious HSL colors)
//   const gradientStyle = useMemo(() => {
//     let v = Number(seed) || Date.now();
//     const rand = (n = 360) => {
//       v = (v * 1664525 + 1013904223) % 4294967296;
//       return v % n;
//     };
//     const base = rand(360);
//     const c1 = `hsl(${base} 78% 58%)`;
//     const c2 = `hsl(${(base + 36) % 360} 80% 62%)`;
//     const c3 = `hsl(${(base + 84) % 360} 70% 66%)`;

//     const bg = [
//       `linear-gradient(120deg, ${c1}, ${c2} 40%, ${c3})`,
//       `radial-gradient(30% 30% at 10% 10%, rgba(255,255,255,0.07), transparent 18%)`,
//       `radial-gradient(40% 40% at 90% 70%, rgba(255,255,255,0.05), transparent 22%)`,
//     ].join(", ");

//     return {
//       backgroundImage: bg,
//       backgroundRepeat: "no-repeat",
//       backgroundSize: "150% 150%",
//       backgroundPosition: "50% 50%",
//     };
//   }, [seed]);

//   // parallax pointer tracking
//   useEffect(() => {
//     const el = bannerRef.current;
//     if (!el) return;

//     let lastX = 0;
//     let lastY = 0;

//     const onPointer = (e) => {
//       const rect = el.getBoundingClientRect();
//       const x = Math.min(Math.max(0, e.clientX - rect.left), rect.width);
//       const y = Math.min(Math.max(0, e.clientY - rect.top), rect.height);
//       lastX = x / (rect.width || 1);
//       lastY = y / (rect.height || 1);

//       if (rafRef.current) return;
//       rafRef.current = requestAnimationFrame(() => {
//         setPx((p) => p + (lastX - p) * 0.12);
//         setPy((p) => p + (lastY - p) * 0.12);
//         rafRef.current = null;
//       });
//     };

//     el.addEventListener("pointermove", onPointer);
//     el.addEventListener("pointerenter", onPointer);
//     el.addEventListener("pointerleave", () => {
//       setPx(0.5);
//       setPy(0.5);
//     });

//     return () => {
//       el.removeEventListener("pointermove", onPointer);
//       el.removeEventListener("pointerenter", onPointer);
//       el.removeEventListener("pointerleave", () => {});
//       if (rafRef.current) cancelAnimationFrame(rafRef.current);
//     };
//   }, []);

//   // subtle idle movement on touch devices
//   useEffect(() => {
//     let t = 0;
//     let raf = null;
//     const animate = () => {
//       t += 0.016;
//       setPx(0.5 + Math.sin(t * 0.5) * 0.012);
//       setPy(0.5 + Math.cos(t * 0.35) * 0.008);
//       raf = requestAnimationFrame(animate);
//     };
//     raf = requestAnimationFrame(animate);
//     return () => cancelAnimationFrame(raf);
//   }, []);

//   const bgPosition = `${Math.round(px * 100)}% ${Math.round(py * 100)}%`;

//   const initial = (user.name || "G").trim()[0]?.toUpperCase() ?? "G";

//   // avatar upload preview
//   const onFileChange = (e) => {
//     const f = e.target.files?.[0];
//     if (!f) return;
//     const url = URL.createObjectURL(f);
//     if (uploadedPreview) URL.revokeObjectURL(uploadedPreview);
//     setUploadedPreview(url);
//   };
//   const openFilePicker = () => fileInputRef.current?.click();
//   const removeUploaded = () => {
//     if (uploadedPreview) {
//       URL.revokeObjectURL(uploadedPreview);
//       setUploadedPreview(null);
//       if (fileInputRef.current) fileInputRef.current.value = "";
//     }
//   };

//   // small menu (not exhaustive) beneath the card
//   const menu = [
//     { title: "Your orders", subtitle: "Track, view or return orders", icon: <FiPackage /> },
//     { title: "Add Delivery Addresses", subtitle: "Manage your addresses", icon: <FiMapPin /> },

//   ];

//   return (
//     <div className="min-h-screen bg-gray-50 p-6 flex justify-center">
//       <div className="w-full max-w-4xl">
//         <div className="relative rounded-2xl overflow-hidden shadow-xl">
//           {/* Gradient banner */}
//           <div
//             ref={bannerRef}
//             className="h-40 sm:h-48 w-full transition-[background-position] duration-500 ease-out"
//             style={{
//               ...gradientStyle,
//               backgroundPosition: bgPosition,
//             }}
//             aria-hidden
//           />

//           {/* White card directly under banner (tight look like your screenshot) */}
//           <div className="bg-white rounded-b-2xl -mt-6 px-6 pb-6 shadow-sm">
//             <div className="relative flex items-start gap-6">
//               {/* Avatar column (left). Avatar overlaps banner and card */}
//               <div className="relative -mt-12">
//                 <div className="w-28 h-28 rounded-full border-4 border-white shadow-xl overflow-hidden bg-gray-100">
//                   {uploadedPreview ? (
//                     <img src={uploadedPreview} alt={user.fullName} className="w-full h-full object-cover" />
//                   ) : user.avatarUrl ? (
//                     <Image
//                       src={user.avatarUrl}
//                       alt={user.fullName}
//                       width={112}
//                       height={112}
//                       className="object-cover"
//                       loading="lazy"
//                     />
//                   ) : (
//                     <div className="w-full h-full bg-emerald-600 text-white flex items-center justify-center text-2xl font-semibold">
//                       {initial}
//                     </div>
//                   )}
//                 </div>

//                 {/* small floating board left of avatar (optional decorative) */}
                

//                 {/* Avatar edit buttons below avatar */}
                
//               </div>

//               {/* Name & meta (right) */}
//               <div className="flex-1">
//                 <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 leading-tight">
//                   {user.name ?? "Guest"}
//                 </h1>
                

//                 {/* action buttons */}
//                 <div className="mt-4 flex gap-3">
//                     <button
//                         type="button"
//                         aria-label="Edit profile"
//                         className="inline-flex items-center gap-2 px-3 py-1.5 h-9 rounded-full bg-slate-900 text-white text-sm font-medium shadow hover:opacity-95 transition whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900/30"
//                     >
//                         <FiEdit2 size={16} aria-hidden="true" />
//                         <span>Edit profile</span>
//                     </button>

                    
//                 </div>
//               </div>
//             </div>

//             {/* thin divider */}
//             <div className="mt-6 border-t border-gray-100" />

//             {/* menu list */}
//             <div className="mt-6 grid gap-4">
//                 {menu.map((m) => (
//                   <button
//                     key={m.title}
//                     type="button"
//                     className="w-full text-left bg-white rounded-xl border border-gray-100 shadow-sm px-4 py-4 flex items-center justify-between gap-4 hover:shadow-md transition"
//                   >
//                     <div className="flex items-center gap-4">
//                       <div className="w-12 h-12 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center text-2xl text-gray-700">
//                         {m.icon}
//                       </div>
//                       <div>
//                         <div className="text-sm font-medium text-gray-900">{m.title}</div>
//                         <div className="text-xs text-gray-500 mt-1">{m.subtitle}</div>
//                       </div>
//                     </div>

//                     <div className="text-gray-400">
//                       <FiChevronRight size={18} />
//                     </div>
//                   </button>
//                 ))}
//               </div>
//           </div>
//         </div>

//         {/* regenerate helper */}
//         <div className="mt-6 flex justify-end">
//           <button
//             onClick={() => setSeed(Date.now())}
//             className="text-xs px-3 py-2 rounded-full bg-white border border-gray-100 shadow-sm hover:shadow-md transition"
//           >
//             <Image src={"/wand_stars.png"} height={20} width={20} alt="regenrate banner"/>
            
//           </button>
//       <AlertDialog>
//       <AlertDialogTrigger asChild>
//         <button
//           aria-label="Log out"
//           className="text-xs text-rose-600 px-3 py-2 rounded-full bg-white border border-gray-100 shadow-sm hover:shadow-md transition flex items-center gap-2"
//         >
//           <FiLogOut className="w-4 h-4" aria-hidden />
//           <span>Log Out</span>
//         </button>
//       </AlertDialogTrigger>

//       <AlertDialogContent >
//         <AlertDialogHeader>
//           <AlertDialogTitle className="text-lg">Confirm log out</AlertDialogTitle>
//           <AlertDialogDescription className="text-lg">
//             Are you sure you want to log out?
//           </AlertDialogDescription>
//         </AlertDialogHeader>

//         <AlertDialogFooter >
//           <AlertDialogCancel asChild>
//             <button >
//               No
//             </button>
//           </AlertDialogCancel>

//           <AlertDialogAction asChild>
//             <button
//               onClick={() => {logOut(); redirect("/");}}
//               className="bg-rose-600 hover:bg-rose-700 text-white text-lg"
//             >
//               Yes
//             </button>
//           </AlertDialogAction>
//         </AlertDialogFooter>
//       </AlertDialogContent>
//     </AlertDialog>
//         </div>
//       </div>
//     </div>
//   );
// }
