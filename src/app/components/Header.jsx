// components/Header.jsx
"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FiUser, FiShoppingCart, FiSearch, FiHome } from "react-icons/fi";
import { usePathname } from "next/navigation";
import SearchBar from "./SearchBar";
import CartDrawer from "./smaller components/CartDrawer"; // desktop side drawer
import MobileSearchDrawer from "./smaller components/MobileSearchDrawer";
import MobileCartDrawer from "./smaller components/MobileCartDrawer";
import { useStore } from "@/app/lib/ZustandManager";
import { Suspense } from "react";

export default function Header({ initialCart = [], favCount = 0 }) {
  const pathname = usePathname();

    const isLoggedIn = useStore((s) => s.isLoggedIn);


  const [mobileSearchActive, setMobileSearchActive] = useState(false);
  const [searchResetKey, setSearchResetKey] = useState(0);

  const [cartOpen, setCartOpen] = useState(false); // mobile cart drawer
  const [desktopCartOpen, setDesktopCartOpen] = useState(false); // desktop side drawer

  const [cartItems, setCartItems] = useState(
    initialCart.length
      ? initialCart
      : [
          { id: "oranges", name: "Fresh oranges", price: 3.99, weight: "1kg", image: "/products/oranges.jpg", quantity: 2 },
          { id: "apples", name: "Organic apples", price: 4.5, weight: "1kg", image: "/products/apples.avif", quantity: 1 },
          { id: "bananas", name: "Bananas", price: 2.99, weight: "1kg", image: "/products/bananas.jpg", quantity: 3 },
        ]
  );

  

const cartCount = useStore(state => state.cart.length);

  // activeTab controls which mobile icon/label is emerald.
  // values: "home" | "search" | "cart" | "account" | null
  const [activeTab, setActiveTab] = useState(null);

  // If the route changes (user navigated via Link / router), clear highlight
  useEffect(() => {
    setActiveTab(null);
    // also close any open mobile drawers to be safe
    setMobileSearchActive(false);
    setCartOpen(false);
  }, [pathname]);

  // --- centralized history/pushedDrawer logic (keeps single transient history entry) ---
  // the code below mirrors your previous approach where Header controls history
  const [pushedDrawer, setPushedDrawer] = useState(null);

  useEffect(() => {
    const anyOpen = mobileSearchActive || cartOpen;
    if (anyOpen && !pushedDrawer) {
      try {
        window.history.pushState({ __drawer: true }, "");
        setPushedDrawer(mobileSearchActive ? "search" : "cart");
      } catch (err) {
        setPushedDrawer(null);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mobileSearchActive, cartOpen]);

  useEffect(() => {
    const onPop = () => {
      if (mobileSearchActive || cartOpen) {
        setMobileSearchActive(false);
        setCartOpen(false);
        setPushedDrawer(null);
        setActiveTab(null);
      }
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [mobileSearchActive, cartOpen]);

  // --- helpers that also update activeTab appropriately ---

  const openMobileSearch = () => {
    // close cart silently if it was open (no extra history push)
    if (cartOpen) setCartOpen(prev => !prev);
    setMobileSearchActive(prev => !prev);
    setActiveTab("search");
  };

  const closeMobileSearch = () => {
    setMobileSearchActive(prev => !prev);
    setSearchResetKey((k) => k + 1);
    if (pushedDrawer === "search") {
      try {
        window.history.back();
      } catch {}
      setPushedDrawer(null);
    }
    if (activeTab === "search") setActiveTab(null);
  };

  const openMobileCart = () => {
    if (mobileSearchActive) setMobileSearchActive(prev => !prev);
    setCartOpen(prev => !prev);
    setActiveTab("cart");
  };

  const closeMobileCart = () => {
    setCartOpen(false);
    if (pushedDrawer === "cart") {
      try {
        window.history.back();
      } catch {}
      setPushedDrawer(null);
    }
    if (activeTab === "cart") setActiveTab(null);
  };

  const openDesktopCart = () => setDesktopCartOpen(true);
  const closeDesktopCart = () => setDesktopCartOpen(false);

  // cart helpers
  const handleRemove = (id) => setCartItems((prev) => prev.filter((p) => p.id !== id));
  const handleQtyChange = (id, qty) => setCartItems((prev) => prev.map((p) => (p.id === id ? { ...p, quantity: qty } : p)));

  // When user presses Home or Account, close any open drawers and set activeTab
  const handleHomeClick = () => {
    // close drawers
    setMobileSearchActive(false);
    setCartOpen(false);
    setActiveTab("home");
  };

  const handleAccountClick = () => {
    setMobileSearchActive(false);
    setCartOpen(false);
    setActiveTab("account");
  };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-[9999] bg-transparent">
        <div className="max-w-6xl mx-auto px-4 py-4">
          {/* mobile compact top */}
          

          {/* desktop header */}
          <div className="hidden sm:flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/">
                <div className="bg-white/90 w-30 h-15 rounded-xl flex items-center justify-center text-yellow-400 text-lg drop-shadow-lg">
                  <Image src="/The fruit basket logo.png" height={48} width={140} alt="The fruit basket logo" />
                </div>
              </Link>

              

            </div>

            <div className="flex-1 mx-6">
              <Suspense>
               <SearchBar />
              </Suspense>
            </div>

            <div className="flex items-center gap-3">
              {isLoggedIn ?(
              
            <Link href="/profile">
              <button type="button" aria-label="Account" className="bg-white/90 relative p-2 rounded-full hover:bg-gray-100/40 text-black transition focus:outline-none focus:ring-2 focus:ring-yellow-300">
                <FiUser size={18} />              
              </button>
            </Link>
            ) : (<Link href="/sign-up">
                  <button type="button" className="text-sm px-4 py-2 rounded-full bg-black text-white font-semibold shadow-sm hover:bg-yellow-500 focus:outline-none focus:ring-2 focus:ring-yellow-300 transition">
                    Login
                  </button>
              </Link>) 
              }

              <div className="flex items-center gap-2">
                <button type="button" aria-label="Open desktop cart" onClick={openDesktopCart} className="bg-white/90 relative p-2 rounded-full hover:bg-gray-100/40 text-black transition focus:outline-none focus:ring-2 focus:ring-yellow-300">
                  <FiShoppingCart size={18} />
                  <span className={`absolute -top-1 -right-1 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-semibold leading-none rounded-full ${cartCount > 0 ? "bg-yellow-600 text-white" : "bg-gray-200 text-gray-700"}`} aria-hidden="true">
                    {cartCount}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* mobile bottom nav */}
      <nav aria-label="Mobile bottom navigation" className="sm:hidden fixed bottom-0 left-0 right-0 z-[9999] bg-white/95 backdrop-blur-md border-t border-gray-200" style={{ paddingBottom: "env(safe-area-inset-bottom)", paddingTop: 6 }}>
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Home */}
            <button
              type="button"
              aria-label="Home"
              aria-pressed={activeTab === "home"}
              onClick={() => {
                handleHomeClick();
                // Let Link handle navigation — using Link below ensures valid anchor semantics if you want
              }}
              className="flex-1 w-full flex flex-col items-center justify-center gap-1 py-2"
            >
              <Link href="/" className="w-full flex flex-col items-center justify-center gap-1 py-2">
                <span className={`inline-flex flex-col items-center`}>
                  <FiHome className={`w-6 h-6 ${activeTab === "home" ? "text-emerald-600" : "text-gray-700"}`} />
                  <span className={`text-xs ${activeTab === "home" ? "text-emerald-600" : "text-gray-700"}`}>Home</span>
                </span>
              </Link>
            </button>

            {/* Search (opens drawer) */}
            <button
              type="button"
              aria-label="Search"
              aria-pressed={activeTab === "search"}
              onClick={() => openMobileSearch()}
              className="flex-1 w-full"
            >
              <div className="w-full flex flex-col items-center justify-center gap-1 py-2">
                <FiSearch className={`w-6 h-6 ${activeTab === "search" ? "text-emerald-600" : "text-gray-700"}`} />
                <span className={`text-xs ${activeTab === "search" ? "text-emerald-600" : "text-gray-700"}`}>Search</span>
              </div>
            </button>

            {/* Cart (opens mobile cart drawer) */}
            <button
              type="button"
              aria-label="Cart"
              aria-pressed={activeTab === "cart"}
              onClick={() => openMobileCart()}
              className="flex-1 w-full"
            >
              <div className="w-full flex flex-col items-center justify-center gap-1 py-2 relative">
                <FiShoppingCart className={`w-6 h-6 ${activeTab === "cart" ? "text-emerald-600" : "text-gray-700"}`} />
                <span className={`text-xs ${activeTab === "cart" ? "text-emerald-600" : "text-gray-700"}`}>Cart</span>
                <span className={`absolute -top-1 right-6 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-semibold leading-none rounded-full ${cartCount > 0 ? "bg-yellow-600 text-white" : "bg-gray-200 text-gray-700"}`}>
                  {cartCount}
                </span>
              </div>
            </button>

            {/* Account */}
            <button
              type="button"
              aria-label="Account"
              aria-pressed={activeTab === "account"}
              onClick={() => {
                handleAccountClick();
                // navigate to account page
              }}
              className="flex-1 w-full"
            >
              <Link href="/profile" className="w-full flex flex-col items-center justify-center gap-1 py-2">
                <FiUser className={`w-6 h-6 ${activeTab === "account" ? "text-emerald-600" : "text-gray-700"}`} />
                <span className={`text-xs ${activeTab === "account" ? "text-emerald-600" : "text-gray-700"}`}>You</span>
              </Link>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile drawers (search & cart) - controlled by Header */}
      <MobileSearchDrawer open={mobileSearchActive} onClose={closeMobileSearch} resetKey={searchResetKey} />
      <MobileCartDrawer open={cartOpen} onClose={closeMobileCart} />

      {/* Desktop side cart */}
      <CartDrawer open={desktopCartOpen} onClose={closeDesktopCart} />
    </>
  );
}
