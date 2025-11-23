// components/MainShop.jsx
"use client";

import React, { useEffect, useState, useRef } from "react";
import { ProductCard } from "./smaller components/ProductCard";
import ProductCardSkeleton from "./skeletons/ProductCardSkeleton";
import { inter, openSans } from "@/app/lib/fonts";
import { motion } from "framer-motion";
import { Category } from "./Category";
import { useRouter, usePathname, useSearchParams } from "next/navigation";

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

export const MainShop = () => {
  const DEFAULT_LIMIT = 10;

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // core state
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState("all");
  const [name, setName] = useState(""); // search name filter
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchedCount, setFetchedCount] = useState(0);
  const [error, setError] = useState("");

  // categories
  const categories = [
    "All",
    "Frozen food",
    "Vegetable",
    "Snacks",
    "Chicken",
    "Meat & Ball",
    "Dairy & Milk",
    "Chocolate",
    "Fruit",
  ];

  const normalizeCategory = (c) =>
    typeof c === "string" ? c.trim().toLowerCase() : "all";

  // parse URL params whenever they change (keeps component in sync with navigation)

  useEffect(() => {
    const params = new URLSearchParams();
    if (name) params.set("name", name);
    if (category && category !== "all") params.set("category", category);
    if (limit && limit !== DEFAULT_LIMIT) params.set("limit", String(limit));
    if (page && page !== 1) params.set("page", String(page));

    const newQs = params.toString();
    const currentQs = searchParams?.toString() ?? "";

    if (newQs === currentQs) return; // avoid unnecessary router.replace

    const target = newQs ? `${pathname}?${newQs}` : pathname;
    router.replace(target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, category, limit, page]);
  useEffect(() => {
    const qs = searchParams?.toString() ?? "";
    if (!qs) {
      // reset to defaults if no params
      setCategory("all");
      setName("");
      setLimit(DEFAULT_LIMIT);
      setPage(1);
      return;
    }

    const catParam = searchParams?.get("category") ?? searchParams?.get("cat");
    const limitParam = searchParams?.get("limit");
    const pageParam = searchParams?.get("page");
    const nameParam = searchParams?.get("name") ?? "";

    if (catParam) setCategory(normalizeCategory(catParam));
    else setCategory("all");

    if (limitParam) {
      const parsed = Number(limitParam);
      if (!Number.isNaN(parsed) && parsed > 0) setLimit(Math.max(1, Math.min(100, parsed)));
      else setLimit(DEFAULT_LIMIT);
    } else {
      setLimit(DEFAULT_LIMIT);
    }

    if (pageParam) {
      const parsed = Number(pageParam);
      if (!Number.isNaN(parsed) && parsed > 0) setPage(Math.max(1, Math.floor(parsed)));
      else setPage(1);
    } else {
      setPage(1);
    }

    setName((nameParam || "").trim());
  }, [searchParams?.toString()]);

  // persist category, limit, page, name to URL (only if it differs)
  

  // fetch products when page/category/limit/name change
  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    const doFetch = async () => {
      setLoading(true);
      setError("");
      try {
        const cat = normalizeCategory(category);
        let url = `/api/products?page=${page}&limit=${limit}`;
        if (cat && cat !== "all") url += `&category=${encodeURIComponent(cat)}`;
        if (name && name.trim()) url += `&name=${encodeURIComponent(name.trim())}`;

        const res = await fetch(url, { signal: controller.signal });
        const text = await res.text();
        const payload = text ? JSON.parse(text) : null;

        if (!res.ok) {
          throw new Error(payload?.error || `Server error ${res.status}`);
        }

        if (!cancelled) {
          setProducts(payload.data || []);
          setFetchedCount(Number(payload.fetched ?? (payload.data || []).length));
        }
      } catch (err) {
        if (err.name === "AbortError") return;
        console.error("Failed to fetch products:", err);
        if (!cancelled) {
          setError("Failed to load products.");
          setProducts([]);
          setFetchedCount(0);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    doFetch();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [page, category, limit, name]);

  const goPrevious = () => setPage((p) => Math.max(1, p - 1));
  const goNext = () => {
    if (fetchedCount === limit) setPage((p) => p + 1);
  };

  const showNext = fetchedCount === limit;
  const showPrevious = page > 1;

  // framer variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
        delayChildren: 0.06,
      },
    },
  };

  const brickVariants = {
    hidden: { opacity: 0, y: 10, scale: 0.995 },
    visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.35, ease: "easeOut" } },
  };

  // category pill clicked
  const onCategoryChange = (cat) => {
    const normalized = normalizeCategory(cat);
    if (normalized === category) return;
    setCategory(normalized);
    setPage(1);
  };

  // limit changed
  const onLimitChange = (newLimit) => {
    const parsed = Number(newLimit) || DEFAULT_LIMIT;
    const bounded = Math.max(1, Math.min(100, parsed));
    if (bounded === limit) return;
    setLimit(bounded);
    setPage(1);
  };

  return (
    <section className="py-8 px-4 sm:py-12 sm:px-6 max-w-7xl mx-auto">
      <motion.div initial="hidden" animate="visible" variants={containerVariants}>
        <motion.div variants={brickVariants} className="mb-6">
          <h2 className={`text-2xl sm:text-3xl font-bold text-gray-900 ${inter.className}`}>
            Our specials this week
          </h2>
          <p className={`text-gray-600 mt-1 ${openSans.className}`}>
            Discover our wide range of fresh, organic fruits and vegetables
          </p>
        </motion.div>

        {/* controls */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <motion.div variants={brickVariants} className="min-w-0 flex-1">
            <Category categories={categories} initial={category || "all"} onChange={onCategoryChange} />
          </motion.div>

          <motion.div variants={brickVariants} className="flex items-center gap-2 shrink-0">
            <label htmlFor="limit-select" className="text-sm text-gray-600 sr-only sm:inline">Show</label>
            <select
              id="limit-select"
              value={limit}
              onChange={(e) => onLimitChange(e.target.value)}
              className="rounded-md border px-3 py-2 text-sm bg-white"
              aria-label="Products per page"
            >
              <option value={5}>5 / page</option>
              <option value={10}>10 / page</option>
              <option value={20}>20 / page</option>
              <option value={50}>50 / page</option>
            </select>
          </motion.div>
        </div>

        <motion.div variants={containerVariants} className="mt-4 columns-2 sm:columns-3 lg:columns-4 gap-4 [&>*]:inline-block">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <motion.div key={i} variants={brickVariants} className="break-inside-avoid mb-4 inline-block w-full">
                <ProductCardSkeleton />
              </motion.div>
            ))
          ) : products.length === 0 ? (
            <motion.div variants={brickVariants} className="col-span-1 sm:col-span-2 lg:col-span-3 py-12 text-center text-gray-500">
              No products found.
            </motion.div>
          ) : (
            products.map((product) => (
              <motion.div key={product.id} variants={brickVariants} className="break-inside-avoid mb-4 inline-block w-full">
                <ProductCard
                  product={{
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    weight: product.weight,
                    category: product.category,
                    image: product.image_url[0],
                    description: product.description ?? "",
                  }}
                />
              </motion.div>
            ))
          )}
        </motion.div>

        <motion.div variants={brickVariants} className="mt-6 sm:mt-8 flex flex-col items-center justify-center gap-3">
          {error && <div className="text-sm text-rose-600">{error}</div>}

          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  onClick={(e) => { e.preventDefault(); if (showPrevious) goPrevious(); }}
                  aria-disabled={!showPrevious}
                  className={`px-3 py-1 rounded ${!showPrevious ? "opacity-40 pointer-events-none" : ""}`}
                />
              </PaginationItem>

              <PaginationItem>
                <PaginationLink href="#" onClick={(e) => e.preventDefault()}>{page}</PaginationLink>
              </PaginationItem>

              {showNext && <PaginationItem><PaginationEllipsis /></PaginationItem>}

              {showNext && (
                <PaginationItem>
                  <PaginationNext
                    href="#"
                    onClick={(e) => { e.preventDefault(); goNext(); }}
                    className="px-3 py-1 rounded"
                  />
                </PaginationItem>
              )}
            </PaginationContent>
          </Pagination>
        </motion.div>
      </motion.div>
    </section>
  );
};



// // components/MainShop.jsx
// "use client";

// import React, { useEffect, useState, useRef } from "react";
// import { ProductCard } from "./smaller components/ProductCard";
// import ProductCardSkeleton from "./skeletons/ProductCardSkeleton";
// import { inter, openSans } from "@/app/lib/fonts";
// import { motion } from "framer-motion";
// import { Category } from "./Category";
// import { useRouter, usePathname, useSearchParams } from "next/navigation";

// import {
//   Pagination,
//   PaginationContent,
//   PaginationEllipsis,
//   PaginationItem,
//   PaginationLink,
//   PaginationNext,
//   PaginationPrevious,
// } from "@/components/ui/pagination";

// export const MainShop = () => {
//   const DEFAULT_LIMIT = 10;

//   const router = useRouter();
//   const pathname = usePathname();
//   const searchParams = useSearchParams();

//   // core state
//   const [page, setPage] = useState(1);
//   const [category, setCategory] = useState("all");
//   const [limit, setLimit] = useState(DEFAULT_LIMIT);
//   const [products, setProducts] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [fetchedCount, setFetchedCount] = useState(0);
//   const [error, setError] = useState("");

//   const initialized = useRef(false); // guard to read URL once

//   const categories = [
//     "All",
//     "Frozen food",
//     "Vegetable",
//     "Snacks",
//     "Chicken",
//     "Meat & Ball",
//     "Dairy & Milk",
//     "Chocolate",
//     "Fruit",
//   ];

//   const normalizeCategory = (c) =>
//     typeof c === "string" ? c.trim().toLowerCase() : "all";

//   // read URL params once on mount
//   useEffect(() => {
//     if (initialized.current) return;

//     try {
//       const catParam = searchParams?.get("category") ?? searchParams?.get("cat");
//       const limitParam = searchParams?.get("limit");
//       const pageParam = searchParams?.get("page");

//       if (catParam) {
//         setCategory(normalizeCategory(catParam));
//       }

//       if (limitParam) {
//         const parsedLimit = Number(limitParam);
//         if (!Number.isNaN(parsedLimit) && parsedLimit > 0) {
//           setLimit(Math.max(1, Math.min(100, parsedLimit)));
//         }
//       }

//       if (pageParam) {
//         const parsedPage = Number(pageParam);
//         if (!Number.isNaN(parsedPage) && parsedPage > 0) {
//           setPage(Math.max(1, Math.floor(parsedPage)));
//         }
//       }
//     } catch (err) {
//       console.warn("Failed to parse url params:", err);
//     } finally {
//       initialized.current = true;
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // persist category, limit, page to URL (replace -> no new history entries)
//   useEffect(() => {
//     if (!initialized.current) return;

//     const params = new URLSearchParams();
//     if (category && category !== "all") params.set("category", category);
//     if (limit && limit !== DEFAULT_LIMIT) params.set("limit", String(limit));
//     if (page && page !== 1) params.set("page", String(page));

//     const qs = params.toString();
//     const target = qs ? `${pathname}?${qs}` : pathname;

//     router.replace(target);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [category, limit, page]);

//   // fetch products when page/category/limit change (only after init)
//   useEffect(() => {
//     if (!initialized.current) return;

//     const controller = new AbortController();
//     let cancelled = false;

//     const doFetch = async () => {
//       setLoading(true);
//       setError("");
//       try {
//         const cat = normalizeCategory(category);
//         let url = `/api/products?page=${page}&limit=${limit}`;
//         if (cat && cat !== "all") url += `&category=${encodeURIComponent(cat)}`;

//         const res = await fetch(url, { signal: controller.signal });
//         const text = await res.text();
//         const payload = text ? JSON.parse(text) : null;

//         if (!res.ok) {
//           throw new Error(payload?.error || `Server error ${res.status}`);
//         }

//         if (!cancelled) {
//           setProducts(payload.data || []);
//           setFetchedCount(Number(payload.fetched ?? (payload.data || []).length));
//         }
//       } catch (err) {
//         if (err.name === "AbortError") return;
//         console.error("Failed to fetch products:", err);
//         if (!cancelled) {
//           setError("Failed to load products.");
//           setProducts([]);
//           setFetchedCount(0);
//         }
//       } finally {
//         if (!cancelled) setLoading(false);
//       }
//     };

//     doFetch();

//     return () => {
//       cancelled = true;
//       controller.abort();
//     };
//   }, [page, category, limit]);

//   const goPrevious = () => setPage((p) => Math.max(1, p - 1));
//   const goNext = () => {
//     if (fetchedCount === limit) setPage((p) => p + 1);
//   };

//   const showNext = fetchedCount === limit;
//   const showPrevious = page > 1;

//   // framer variants
//   const containerVariants = {
//     hidden: { opacity: 0 },
//     visible: {
//       opacity: 1,
//       transition: {
//         staggerChildren: 0.05,
//         delayChildren: 0.06,
//       },
//     },
//   };

//   const brickVariants = {
//     hidden: { opacity: 0, y: 10, scale: 0.995 },
//     visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.35, ease: "easeOut" } },
//   };

//   // called when a category pill is clicked
//   const onCategoryChange = (cat) => {
//     const normalized = normalizeCategory(cat);
//     if (normalized === category) return;
//     setCategory(normalized);
//     setPage(1);
//   };

//   // called when user selects different limit
//   const onLimitChange = (newLimit) => {
//     const parsed = Number(newLimit) || DEFAULT_LIMIT;
//     const bounded = Math.max(1, Math.min(100, parsed));
//     if (bounded === limit) return;
//     setLimit(bounded);
//     setPage(1);
//   };

//   return (
//     <section className="py-8 px-4 sm:py-12 sm:px-6 max-w-7xl mx-auto">
//       <motion.div initial="hidden" animate="visible" variants={containerVariants}>
//         <motion.div variants={brickVariants} className="mb-6">
//           <h2 className={`text-2xl sm:text-3xl font-bold text-gray-900 ${inter.className}`}>
//             Our specials this week
//           </h2>
//           <p className={`text-gray-600 mt-1 ${openSans.className}`}>
//             Discover our wide range of fresh, organic fruits and vegetables
//           </p>
//         </motion.div>

//         {/* Responsive top controls - mobile-first */}
//         <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
//           {/* Category area: allow to shrink properly on small screens */}
//           <motion.div variants={brickVariants} className="min-w-0 flex-1">
//             {/* Category is horizontally scrollable itself */}
//             <Category categories={categories} initial={category || "all"} onChange={onCategoryChange} />
//           </motion.div>

//           {/* Limit selector: stacked on mobile, aligned right on sm+ */}
//           <motion.div variants={brickVariants} className="flex items-center gap-2 shrink-0">
//             <label htmlFor="limit-select" className="text-sm text-gray-600 sr-only sm:inline">
//               Show
//             </label>
//             <select
//               id="limit-select"
//               value={limit}
//               onChange={(e) => onLimitChange(e.target.value)}
//               className="rounded-md border px-3 py-2 text-sm bg-white"
//               aria-label="Products per page"
//             >
//               <option value={5}>5 / page</option>
//               <option value={10}>10 / page</option>
//               <option value={20}>20 / page</option>
//               <option value={50}>50 / page</option>
//             </select>
//           </motion.div>
//         </div>

//         <motion.div
//           variants={containerVariants}
//           className="mt-4 columns-2 sm:columns-3 lg:columns-4 gap-4 [&>*]:inline-block"
//         >
//           {loading ? (
//             Array.from({ length: 6 }).map((_, i) => (
//               <motion.div key={i} variants={brickVariants} className="break-inside-avoid mb-4 inline-block w-full">
//                 <ProductCardSkeleton />
//               </motion.div>
//             ))
//           ) : products.length === 0 ? (
//             <motion.div variants={brickVariants} className="col-span-1 sm:col-span-2 lg:col-span-3 py-12 text-center text-gray-500">
//               No products found.
//             </motion.div>
//           ) : (
//             products.map((product) => (
//               <motion.div key={product.id} variants={brickVariants} className="break-inside-avoid mb-4 inline-block w-full">
//                 <ProductCard
//                   product={{
//                     id: product.id,
//                     name: product.name,
//                     price: product.price,
//                     weight: product.weight,
//                     category: product.category,
//                     image: product.image_url,
//                     description: product.description ?? "",
//                   }}
//                 />
//               </motion.div>
//             ))
//           )}
//         </motion.div>

//         <motion.div variants={brickVariants} className="mt-6 sm:mt-8 flex flex-col items-center justify-center gap-3">
//           {error && <div className="text-sm text-rose-600">{error}</div>}

//           <Pagination>
//             <PaginationContent>
//               <PaginationItem>
//                 <PaginationPrevious
//                   href="#"
//                   onClick={(e) => {
//                     e.preventDefault();
//                     if (showPrevious) goPrevious();
//                   }}
//                   aria-disabled={!showPrevious}
//                   className={`px-3 py-1 rounded ${!showPrevious ? "opacity-40 pointer-events-none" : ""}`}
//                 />
//               </PaginationItem>

//               <PaginationItem>
//                 <PaginationLink
//                   href="#"
//                   onClick={(e) => {
//                     e.preventDefault();
//                   }}
//                 >
//                   {page}
//                 </PaginationLink>
//               </PaginationItem>

//               {showNext && (
//                 <PaginationItem>
//                   <PaginationEllipsis />
//                 </PaginationItem>
//               )}

//               {showNext && (
//                 <PaginationItem>
//                   <PaginationNext
//                     href="#"
//                     onClick={(e) => {
//                       e.preventDefault();
//                       goNext();
//                     }}
//                     className="px-3 py-1 rounded"
//                   />
//                 </PaginationItem>
//               )}
//             </PaginationContent>
//           </Pagination>
//         </motion.div>
//       </motion.div>
//     </section>
//   );
// };




// // components/MainShop.jsx
// "use client";

// import React, { useEffect, useState } from "react";
// import { ProductCard } from "./smaller components/ProductCard";
// import ProductCardSkeleton from "./skeletons/ProductCardSkeleton";
// import { inter, openSans } from "@/app/lib/fonts";
// import { motion } from "framer-motion";
// import { Category } from "./Category";

// import {
//   Pagination,
//   PaginationContent,
//   PaginationEllipsis,
//   PaginationItem,
//   PaginationLink,
//   PaginationNext,
//   PaginationPrevious,
// } from "@/components/ui/pagination";

// export const MainShop = () => {
//   const LIMIT = 10;
//   const [page, setPage] = useState(1);
//   const [category, setCategory] = useState("all"); // current category (string)
//   const [products, setProducts] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [fetchedCount, setFetchedCount] = useState(0);
//   const [error, setError] = useState("");

//   const categories = [
//     "All",
//     "Frozen food",
//     "Vegetable",
//     "Snacks",
//     "Chicken",
//     "Meat & Ball",
//     "Dairy & Milk",
//     "Chocolate",
//     "Fruits",
//   ];

//   const normalizeCategory = (c) =>
//     typeof c === "string" ? c.trim().toLowerCase() : "all";

//   // Fetch inside effect (no dependency on an externally-created async fn)
//   useEffect(() => {
//     const controller = new AbortController();
//     const doFetch = async () => {
//       setLoading(true);
//       setError("");
//       try {
//         const cat = normalizeCategory(category);
//         let url = `/api/products?page=${page}&limit=${LIMIT}`;
//         if (cat && cat !== "all") url += `&category=${encodeURIComponent(cat)}`;

//         const res = await fetch(url, { signal: controller.signal });
//         const text = await res.text();
//         const payload = text ? JSON.parse(text) : null;

//         if (!res.ok) {
//           throw new Error(payload?.error || `Server error ${res.status}`);
//         }

//         setProducts(payload.data || []);
//         setFetchedCount(Number(payload.fetched ?? (payload.data || []).length));
//       } catch (err) {
//         if (err.name === "AbortError") {
//           // cancelled - ignore
//           return;
//         }
//         console.error("Failed to fetch products:", err);
//         setError("Failed to load products.");
//         setProducts([]);
//         setFetchedCount(0);
//       } finally {
//         setLoading(false);
//       }
//     };

//     doFetch();

//     return () => {
//       controller.abort();
//     };
//     // only run when page or category change
//   }, [page, category]);

//   const goPrevious = () => setPage((p) => Math.max(1, p - 1));
//   const goNext = () => {
//     if (fetchedCount === LIMIT) setPage((p) => p + 1);
//   };

//   const showNext = fetchedCount === LIMIT;
//   const showPrevious = page > 1;

//   // framer variants
//   const containerVariants = {
//     hidden: { opacity: 0 },
//     visible: {
//       opacity: 1,
//       transition: {
//         staggerChildren: 0.05,
//         delayChildren: 0.06,
//       },
//     },
//   };

//   const brickVariants = {
//     hidden: { opacity: 0, y: 10, scale: 0.995 },
//     visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.35, ease: "easeOut" } },
//   };

//   // category click handler (passed to Category). Only update when value actually changes.
//   const onCategoryChange = (cat) => {
//     const normalized = normalizeCategory(cat);
//     if (normalized === category) {
//       // same category clicked — no state change, no fetch
//       return;
//     }
//     setCategory(normalized);
//     setPage(1); // reset pagination when category changes
//   };

//   return (
//     <section className="py-8 px-4 sm:py-12 sm:px-6 max-w-7xl mx-auto">
//       <motion.div initial="hidden" animate="visible" variants={containerVariants}>
//         <motion.div variants={brickVariants} className="mb-6">
//           <h2 className={`text-2xl sm:text-3xl font-bold text-gray-900 ${inter.className}`}>
//             Our specials this week
//           </h2>
//           <p className={`text-gray-600 mt-1 ${openSans.className}`}>
//             Discover our wide range of fresh, organic fruits and vegetables
//           </p>
//         </motion.div>

//         <motion.div variants={brickVariants} className="mb-4">
//           <Category categories={categories} initial="all" onChange={onCategoryChange} />
//         </motion.div>

//         <motion.div
//           variants={containerVariants}
//           className="mt-4 columns-2 sm:columns-3 lg:columns-4 gap-4 [&>*]:inline-block"
//         >
//           {loading ? (
//             Array.from({ length: 6 }).map((_, i) => (
//               <motion.div key={i} variants={brickVariants} className="break-inside-avoid mb-4 inline-block w-full">
//                 <ProductCardSkeleton />
//               </motion.div>
//             ))
//           ) : products.length === 0 ? (
//             <motion.div variants={brickVariants} className="col-span-1 sm:col-span-2 lg:col-span-3 py-12 text-center text-gray-500">
//               No products found.
//             </motion.div>
//           ) : (
//             products.map((product) => (
//               <motion.div key={product.id} variants={brickVariants} className="break-inside-avoid mb-4 inline-block w-full">
//                 <ProductCard
//                   product={{
//                     id: product.id,
//                     name: product.name,
//                     price: product.price,
//                     weight: product.weight,
//                     category: product.category,
//                     image: product.image_url,
//                     description: product.description ?? "",
//                   }}
//                 />
//               </motion.div>
//             ))
//           )}
//         </motion.div>

//         <motion.div variants={brickVariants} className="mt-6 sm:mt-8 flex flex-col items-center justify-center gap-3">
//           {error && <div className="text-sm text-rose-600">{error}</div>}

//           <Pagination>
//             <PaginationContent>
//               <PaginationItem>
//                 <PaginationPrevious
//                   href="#"
//                   onClick={(e) => {
//                     e.preventDefault();
//                     if (showPrevious) goPrevious();
//                   }}
//                   aria-disabled={!showPrevious}
//                   className={`px-3 py-1 rounded ${!showPrevious ? "opacity-40 pointer-events-none" : ""}`}
//                 />
//               </PaginationItem>

//               <PaginationItem>
//                 <PaginationLink href="#" onClick={(e) => e.preventDefault()}>
//                   {page}
//                 </PaginationLink>
//               </PaginationItem>

//               {showNext && (
//                 <PaginationItem>
//                   <PaginationEllipsis />
//                 </PaginationItem>
//               )}

//               {showNext && (
//                 <PaginationItem>
//                   <PaginationNext
//                     href="#"
//                     onClick={(e) => {
//                       e.preventDefault();
//                       goNext();
//                     }}
//                     className="px-3 py-1 rounded"
//                   />
//                 </PaginationItem>
//               )}
//             </PaginationContent>
//           </Pagination>
//         </motion.div>
//       </motion.div>
//     </section>
//   );
// };



// // components/MainShop.jsx
// "use client";

// import React, { useEffect, useState, useCallback } from "react";
// import { ProductCard } from "./smaller components/ProductCard";
// import ProductCardSkeleton from "./skeletons/ProductCardSkeleton";
// import { inter, openSans } from "@/app/lib/fonts";
// import { motion } from "framer-motion";
// import { FiChevronRight } from "react-icons/fi";
// import { Category } from "./Category";

// import {
//   Pagination,
//   PaginationContent,
//   PaginationEllipsis,
//   PaginationItem,
//   PaginationLink,
//   PaginationNext,
//   PaginationPrevious,
// } from "@/components/ui/pagination";

// /**
//  * MainShop
//  * - Mobile-first: 2-column masonry using CSS columns on mobile
//  * - Fetches products via Category (Category triggers fetch on category/page change)
//  * - Shows 6 skeletons while loading
//  * - Adds subtle staggered animations with framer-motion
//  */

// export const MainShop = () => {
//   // pagination + fetch limit
//   const LIMIT = 10;
//   const [page, setPage] = useState(1);

//   // data/loading state (MainShop owns these, Category will update them)
//   const [products, setProducts] = useState([]); // fetched rows
//   const [loading, setLoading] = useState(true);
//   const [fetchedCount, setFetchedCount] = useState(0);
//   const [error, setError] = useState("");

//   // category list (include "all")
//   const categories = [
//     "all",
//     "Frozen food",
//     "Vegetable",
//     "Snacks",
//     "Chicken",
//     "Meat & Ball",
//     "Dairy & Milk",
//     "Chocolate",
//     "Fruit",
//   ];

//   // pagination helpers
//   const goPrevious = () => setPage((p) => Math.max(1, p - 1));
//   const goNext = () => {
//     if (fetchedCount === LIMIT) setPage((p) => p + 1);
//   };

//   const showNext = fetchedCount === LIMIT;
//   const showPrevious = page > 1;

//   // framer-motion variants (staggered)
//   const containerVariants = {
//     hidden: { opacity: 0 },
//     visible: {
//       opacity: 1,
//       transition: {
//         staggerChildren: 0.05,
//         delayChildren: 0.06,
//       },
//     },
//   };

//   const brickVariants = {
//     hidden: { opacity: 0, y: 10, scale: 0.995 },
//     visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.35, ease: "easeOut" } },
//   };

//   return (
//     <section className="py-8 px-4 sm:py-12 sm:px-6 max-w-7xl mx-auto">
//       <motion.div initial="hidden" animate="visible" variants={containerVariants}>
//         <motion.div variants={brickVariants} className="mb-6">
//           <h2 className={`text-2xl sm:text-3xl font-bold text-gray-900 ${inter.className}`}>
//             Our specials this week
//           </h2>
//           <p className={`text-gray-600 mt-1 ${openSans.className}`}>
//             Discover our wide range of fresh, organic fruits and vegetables
//           </p>
//         </motion.div>

//         {/* Pass the setter hooks & page/limit to Category so it handles fetching */}
//         <motion.div variants={brickVariants} className="mb-4">
//           <Category
//             categories={categories}
//             initial="all"
//             // lifted setters & state - Category will call the API and update these
//             page={page}
//             limit={LIMIT}
//             setPage={setPage}
//             setProducts={setProducts}
//             setLoading={setLoading}
//             setFetchedCount={setFetchedCount}
//             setError={setError}
//           />
//         </motion.div>

//         {/* Masonry container using CSS columns:
//             - mobile-first: 2 columns (columns-2)
//             - sm: 3 columns, lg: 4 columns
//             Each child is animated as a brick and prevented from breaking across columns.
//         */}
//         <motion.div
//           variants={containerVariants}
//           className="mt-4 columns-2 sm:columns-3 lg:columns-4 gap-4 [&>*]:inline-block"
//         >
//           {loading ? (
//             // 6 skeletons while loading (each wrapped as a masonry brick)
//             Array.from({ length: 6 }).map((_, i) => (
//               <motion.div
//                 key={i}
//                 variants={brickVariants}
//                 className="break-inside-avoid mb-4 inline-block w-full"
//               >
//                 <ProductCardSkeleton />
//               </motion.div>
//             ))
//           ) : products.length === 0 ? (
//             <motion.div variants={brickVariants} className="col-span-1 sm:col-span-2 lg:col-span-3 py-12 text-center text-gray-500">
//               No products found.
//             </motion.div>
//           ) : (
//             products.map((product) => (
//               <motion.div
//                 key={product.id}
//                 variants={brickVariants}
//                 className="break-inside-avoid mb-4 inline-block w-full"
//               >
//                 <ProductCard
//                   product={{
//                     id: product.id,
//                     name: product.name,
//                     price: product.price,
//                     weight: product.weight,
//                     category: product.category,
//                     image: product.image_url,
//                     description: product.description ?? "",
//                   }}
//                 />
//               </motion.div>
//             ))
//           )}
//         </motion.div>

//         {/* pagination (centered) */}
//         <motion.div variants={brickVariants} className="mt-6 sm:mt-8 flex flex-col items-center justify-center gap-3">
//           {error && <div className="text-sm text-rose-600">{error}</div>}

//           <Pagination>
//             <PaginationContent>
//               <PaginationItem>
//                 <PaginationPrevious
//                   href="#"
//                   onClick={(e) => {
//                     e.preventDefault();
//                     if (showPrevious) goPrevious();
//                   }}
//                   aria-disabled={!showPrevious}
//                   className={`px-3 py-1 rounded ${!showPrevious ? "opacity-40 pointer-events-none" : ""}`}
//                 />
//               </PaginationItem>

//               <PaginationItem>
//                 <PaginationLink href="#" onClick={(e) => e.preventDefault()}>
//                   {page}
//                 </PaginationLink>
//               </PaginationItem>

//               {showNext && (
//                 <PaginationItem>
//                   <PaginationEllipsis />
//                 </PaginationItem>
//               )}

//               {showNext && (
//                 <PaginationItem>
//                   <PaginationNext
//                     href="#"
//                     onClick={(e) => {
//                       e.preventDefault();
//                       goNext();
//                     }}
//                     className="px-3 py-1 rounded"
//                   />
//                 </PaginationItem>
//               )}
//             </PaginationContent>
//           </Pagination>
//         </motion.div>
//       </motion.div>
//     </section>
//   );
// };













// // components/MainShop.jsx
// "use client";

// import React, { useEffect, useState, useCallback } from "react";
// import { ProductCard } from "./smaller components/ProductCard";
// import ProductCardSkeleton from "./skeletons/ProductCardSkeleton";
// import { inter, openSans } from "@/app/lib/fonts";
// import { motion } from "framer-motion";
// import { FiChevronRight } from "react-icons/fi";
// import { Category } from "./Category";

// import {
//   Pagination,
//   PaginationContent,
//   PaginationEllipsis,
//   PaginationItem,
//   PaginationLink,
//   PaginationNext,
//   PaginationPrevious,
// } from "@/components/ui/pagination";

// /**
//  * MainShop
//  * - Mobile-first: 2-column masonry using CSS columns on mobile
//  * - Fetches 10 products per page from /api/products
//  * - Shows 6 skeletons while loading
//  * - Adds subtle staggered animations with framer-motion
//  */

// export const MainShop = () => {
//   // pagination state
//   const LIMIT = 10;
//   const [page, setPage] = useState(1);
//   const [products, setProducts] = useState([]); // fetched rows
//   const [loading, setLoading] = useState(false);
//   const [fetchedCount, setFetchedCount] = useState(0);
//   const [error, setError] = useState("");

//   const categories = [
//     "Frozen food",
//     "Vegetables",
//     "Snacks",
//     "Chicken",
//     "Meat & Ball",
//     "Dairy & Milk",
//     "Chocolate",
//     "Fruits",
//   ];

//   const fetchPage = useCallback(
//     async (p = 1) => {
//       setLoading(true);
//       setError("");
//       try {
//         const res = await fetch(`/api/products?page=${p}&limit=${LIMIT}`);
//         const text = await res.text();
//         let payload;
//         try {
//           payload = text ? JSON.parse(text) : null;
//         } catch (parseErr) {
//           console.error("Failed to parse products API response:", text);
//           throw new Error("Unexpected server response");
//         }

//         if (!res.ok) {
//           console.error("Products API returned error:", payload);
//           throw new Error(payload?.error || `Server error ${res.status}`);
//         }

//         setProducts(payload.data || []);
//         setFetchedCount(Number(payload.fetched ?? (payload.data || []).length));
//       } catch (err) {
//         console.error("Failed to fetch products:", err);
//         setError("Failed to load products.");
//         setProducts([]);
//         setFetchedCount(0);
//       } finally {
//         setLoading(false);
//       }
//     },
//     [LIMIT]
//   );

//   // initial load & on page change
//   useEffect(() => {
//     fetchPage(page);
//   }, [page, fetchPage]);

//   const goPrevious = () => setPage((p) => Math.max(1, p - 1));
//   const goNext = () => {
//     if (fetchedCount === LIMIT) setPage((p) => p + 1);
//   };

//   const showNext = fetchedCount === LIMIT; // if less than limit, hide Next
//   const showPrevious = page > 1;

//   // framer-motion variants
//   const containerVariants = {
//     hidden: { opacity: 0 },
//     visible: {
//       opacity: 1,
//       transition: {
//         staggerChildren: 0.05,
//         delayChildren: 0.06,
//       },
//     },
//   };

//   const brickVariants = {
//     hidden: { opacity: 0, y: 10, scale: 0.995 },
//     visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.35, ease: "easeOut" } },
//   };

//   return (
//     <section className="py-8 px-4 sm:py-12 sm:px-6 max-w-7xl mx-auto">
//       <motion.div initial="hidden" animate="visible" variants={containerVariants}>
//         <motion.div variants={brickVariants} className="mb-6">
//           <h2 className={`text-2xl sm:text-3xl font-bold text-gray-900 ${inter.className}`}>
//             Our specials this week
//           </h2>
//           <p className={`text-gray-600 mt-1 ${openSans.className}`}>
//             Discover our wide range of fresh, organic fruits and vegetables
//           </p>
//         </motion.div>

//         <motion.div variants={brickVariants} className="mb-4">
//           <Category categories={categories} initial="Vegetables" productsSetter={setProducts}/>
//         </motion.div>

//         {/* Masonry container using CSS columns:
//             - mobile-first: 2 columns (columns-2)
//             - sm: 3 columns, lg: 4 columns
//             Each child is animated as a brick and prevented from breaking across columns.
//         */}
//         <motion.div
//           variants={containerVariants}
//           className="mt-4 columns-2 sm:columns-3 lg:columns-4 gap-4 [&>*]:inline-block"
//         >
//           {loading ? (
//             // 6 skeletons while loading (each wrapped as a masonry brick)
//             Array.from({ length: 6 }).map((_, i) => (
//               <motion.div
//                 key={i}
//                 variants={brickVariants}
//                 className="break-inside-avoid mb-4 inline-block w-full"
//               >
//                 <ProductCardSkeleton />
//               </motion.div>
//             ))
//           ) : products.length === 0 ? (
//             <motion.div variants={brickVariants} className="col-span-1 sm:col-span-2 lg:col-span-3 py-12 text-center text-gray-500">
//               No products found.
//             </motion.div>
//           ) : (
//             products.map((product) => (
//               <motion.div
//                 key={product.id}
//                 variants={brickVariants}
//                 className="break-inside-avoid mb-4 inline-block w-full"
//               >
//                 <ProductCard
//                   product={{
//                     id: product.id,
//                     name: product.name,
//                     price: product.price,
//                     weight: product.weight,
//                     category: product.category,
//                     image: product.image_url,
//                     description: product.description ?? "",
//                   }}
//                 />
//               </motion.div>
//             ))
//           )}
//         </motion.div>

//         {/* pagination (centered) */}
//         <motion.div variants={brickVariants} className="mt-6 sm:mt-8 flex flex-col items-center justify-center gap-3">
//           {error && <div className="text-sm text-rose-600">{error}</div>}

//           <Pagination>
//             <PaginationContent>
//               <PaginationItem>
//                 <PaginationPrevious
//                   href="#"
//                   onClick={(e) => {
//                     e.preventDefault();
//                     if (showPrevious) goPrevious();
//                   }}
//                   aria-disabled={!showPrevious}
//                   className={`px-3 py-1 rounded ${!showPrevious ? "opacity-40 pointer-events-none" : ""}`}
//                 />
//               </PaginationItem>

//               <PaginationItem>
//                 <PaginationLink href="#" onClick={(e) => e.preventDefault()}>
//                   {page}
//                 </PaginationLink>
//               </PaginationItem>

//               {showNext && (
//                 <PaginationItem>
//                   <PaginationEllipsis />
//                 </PaginationItem>
//               )}

//               {showNext && (
//                 <PaginationItem>
//                   <PaginationNext
//                     href="#"
//                     onClick={(e) => {
//                       e.preventDefault();
//                       goNext();
//                     }}
//                     className="px-3 py-1 rounded"
//                   />
//                 </PaginationItem>
//               )}
//             </PaginationContent>
//           </Pagination>
//         </motion.div>
//       </motion.div>
//     </section>
//   );
// };



// "use client";

// import React, { useEffect, useState, useCallback } from "react";
// import { ProductCard } from "./smaller components/ProductCard";
// import ProductCardSkeleton from "./skeletons/ProductCardSkeleton";
// import { inter, openSans } from "@/app/lib/fonts";
// import { motion } from "framer-motion";
// import { FiChevronRight } from "react-icons/fi";
// import { Category } from "./Category";

// import {
//   Pagination,
//   PaginationContent,
//   PaginationEllipsis,
//   PaginationItem,
//   PaginationLink,
//   PaginationNext,
//   PaginationPrevious,
// } from "@/components/ui/pagination";

// /**
//  * MainShop
//  * - Mobile-first: compact paddings, smaller headings on mobile, accessible buttons.
//  * - Fetches 10 products per page from /api/products
//  * - Shows 6 skeletons while loading
//  */

// export const MainShop = () => {
//   // pagination state
//   const LIMIT = 10;
//   const [page, setPage] = useState(1);
//   const [products, setProducts] = useState([]); // fetched rows
//   const [loading, setLoading] = useState(false);
//   const [fetchedCount, setFetchedCount] = useState(0);
//   const [error, setError] = useState("");

//   const categories = [
//     "Frozen food",
//     "Vegetables",
//     "Snacks",
//     "Chicken",
//     "Meat & Ball",
//     "Dairy & Milk",
//     "Chocolate",
//     "Fruits",
//   ];

//   const fetchPage = useCallback(
//     async (p = 1) => {
//       setLoading(true);
//       setError("");
//       try {
//         const res = await fetch(`/api/products?page=${p}&limit=${LIMIT}`);
//         const text = await res.text();
//         let payload;
//         try {
//           payload = text ? JSON.parse(text) : null;
//         } catch (parseErr) {
//           console.error("Failed to parse products API response:", text);
//           throw new Error("Unexpected server response");
//         }

//         if (!res.ok) {
//           console.error("Products API returned error:", payload);
//           throw new Error(payload?.error || `Server error ${res.status}`);
//         }

//         setProducts(payload.data || []);
//         setFetchedCount(Number(payload.fetched ?? (payload.data || []).length));
//       } catch (err) {
//         console.error("Failed to fetch products:", err);
//         setError("Failed to load products.");
//         setProducts([]);
//         setFetchedCount(0);
//       } finally {
//         setLoading(false);
//       }
//     },
//     [LIMIT]
//   );

//   // initial load & on page change
//   useEffect(() => {
//     fetchPage(page);
//   }, [page, fetchPage]);

//   const goPrevious = () => setPage((p) => Math.max(1, p - 1));
//   const goNext = () => {
//     if (fetchedCount === LIMIT) setPage((p) => p + 1);
//   };

//   const showNext = fetchedCount === LIMIT; // if less than limit, hide Next
//   const showPrevious = page > 1;

//   return (
//     <section className="py-8 px-4 sm:py-12 sm:px-6 max-w-7xl mx-auto">
//       <div className="mb-6">
//         <h2 className={`text-2xl sm:text-3xl font-bold text-gray-900 ${inter.className}`}>
//           Our specials this week
//         </h2>
//         <p className={`text-gray-600 mt-1 ${openSans.className}`}>
//           Discover our wide range of fresh, organic fruits and vegetables
//         </p>
//       </div>

//       <Category categories={categories} initial="Vegetables" />

//       {/* grid: mobile-first (1 column on mobile) */}
//       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mt-4">
//         {loading ? (
//           // 6 skeletons while loading (same arrangement as your cards)
//           Array.from({ length: 6 }).map((_, i) => (
//             <ProductCardSkeleton key={i} />
//           ))
//         ) : products.length === 0 ? (
//           // empty
//           <div className="col-span-1 sm:col-span-2 lg:col-span-3 py-12 text-center text-gray-500">
//             No products found.
//           </div>
//         ) : (
//           // render fetched products
//           products.map((product) => (
//             <ProductCard
//               key={product.id}
//               product={{
//                 id: product.id,
//                 name: product.name,
//                 price: product.price,
//                 weight: product.weight,
//                 category: product.category,
//                 image: product.image_url,
//                 description: product.description ?? "",
//               }}
//             />
//           ))
//         )}
//       </div>

//       {/* pagination (centered) */}
//       <div className="mt-6 sm:mt-8 flex flex-col items-center justify-center gap-3">
//         {error && <div className="text-sm text-rose-600">{error}</div>}

//         <Pagination>
//           <PaginationContent>
//             <PaginationItem>
//               <PaginationPrevious
//                 href="#"
//                 onClick={(e) => {
//                   e.preventDefault();
//                   if (showPrevious) goPrevious();
//                 }}
//                 aria-disabled={!showPrevious}
//                 className={`px-3 py-1 rounded ${!showPrevious ? "opacity-40 pointer-events-none" : ""}`}
//               />
//             </PaginationItem>

//             <PaginationItem>
//               <PaginationLink href="#" onClick={(e) => e.preventDefault()}>
//                 {page}
//               </PaginationLink>
//             </PaginationItem>

//             {showNext && (
//               <PaginationItem>
//                 <PaginationEllipsis />
//               </PaginationItem>
//             )}

//             {showNext && (
//               <PaginationItem>
//                 <PaginationNext
//                   href="#"
//                   onClick={(e) => {
//                     e.preventDefault();
//                     goNext();
//                   }}
//                   className="px-3 py-1 rounded"
//                 />
//               </PaginationItem>
//             )}
//           </PaginationContent>
//         </Pagination>

//         {/* "Shop now" CTA below the grid */}
        
//       </div>
//     </section>
//   );
// };






// "use client";

// import React, { useEffect, useState, useCallback } from "react";
// import { ProductCard } from "./smaller components/ProductCard";
// import ProductCardSkeleton from "./skeletons/ProductCardSkeleton";
// import { inter, openSans } from "@/app/lib/fonts";
// import { motion } from "framer-motion";
// import { FiChevronRight } from "react-icons/fi";
// import { Category } from "./Category";

// import {
//   Pagination,
//   PaginationContent,
//   PaginationEllipsis,
//   PaginationItem,
//   PaginationLink,
//   PaginationNext,
//   PaginationPrevious,
// } from "@/components/ui/pagination";

// /**
//  * ShopProductSection
//  * - Fetches 10 products at a time from /api/products
//  * - Shows 6 skeletons while loading
//  * - Hides the Next button when fewer than limit rows are returned
//  */

// export const MainShop = () => {
//   // pagination state
//   const LIMIT = 10;
//   const [page, setPage] = useState(1);
//   const [products, setProducts] = useState([]); // fetched rows
//   const [loading, setLoading] = useState(false);
//   const [fetchedCount, setFetchedCount] = useState(0);
//   const [error, setError] = useState("");

//   // optional category and placeholder arrays (you told me to ignore the placeholders)
//   const categories = [
//     "Frozen food",
//     "Vegetables",
//     "Snacks",
//     "Chicken",
//     "Meat & Ball",
//     "Dairy & Milk",
//     "Chocolate",
//     "Fruits",
//   ];

//   const fetchPage = useCallback(
//     async (p = 1) => {
//       setLoading(true);
//       setError("");
//       try {
//         const res = await fetch(`/api/products?page=${p}&limit=${LIMIT}`);
//         const text = await res.text();
//         let payload;
//         try {
//           payload = text ? JSON.parse(text) : null;
//         } catch (parseErr) {
//           console.error("Failed to parse products API response:", text);
//           throw new Error("Unexpected server response");
//         }

//         if (!res.ok) {
//           console.error("Products API returned error:", payload);
//           throw new Error(payload?.error || `Server error ${res.status}`);
//         }

//         setProducts(payload.data || []);
//         setFetchedCount(Number(payload.fetched || (payload.data || []).length));
//       } catch (err) {
//         console.error("Failed to fetch products:", err);
//         setError("Failed to load products.");
//         setProducts([]);
//         setFetchedCount(0);
//       } finally {
//         setLoading(false);
//       }
//     },
//     [LIMIT]
//   );

//   // initial load & on page change
//   useEffect(() => {
//     fetchPage(page);
//   }, [page, fetchPage]);

//   const goPrevious = () => setPage((p) => Math.max(1, p - 1));
//   const goNext = () => {
//     // Only go next if we fetched exactly LIMIT items (there may be more)
//     if (fetchedCount === LIMIT) setPage((p) => p + 1);
//   };

//   // UI helpers
//   const showNext = fetchedCount === LIMIT; // if less than limit, hide Next
//   const showPrevious = page > 1;

//   return (
//     <section className="py-12 px-6 max-w-7xl mx-auto">
//       <div className="mb-8">
//         <h2 className={`text-3xl font-bold text-gray-900 ${inter.className}`}>Our specials this week</h2>
//         <p className={`text-gray-600 mt-1 ${openSans.className}`}>Discover our wide range of fresh, organic fruits and vegetables</p>
//       </div>

//       <Category categories={categories} initial="Vegetables" />

//       {/* grid */}
//       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
//         {loading
//           ? // 6 skeletons while loading (same arrangement as your cards)
//             Array.from({ length: 6 }).map((_, i) => <ProductCardSkeleton key={i} />)
//           : products.length === 0
//           ? // empty
//             <div className="col-span-1 sm:col-span-2 lg:col-span-3 py-12 text-center text-gray-500">No products found.</div>
//           : // render fetched products
//             products.map((product) => (
//               <ProductCard
//                 key={product.id}
//                 product={{
//                   id: product.id,
//                   name: product.name,
//                   price: product.price,
//                   weight: product.weight,
//                   category: product.category,
//                   image: product.image_url,
//                   description: product.description ?? "",
//                 }}
//               />
//             ))}
//       </div>

//       {/* pagination (centered) */}
//       <div className="mt-8 flex flex-col items-center justify-center gap-3">
//         {error && <div className="text-sm text-rose-600">{error}</div>}

//         <Pagination>
//           <PaginationContent>
//             <PaginationItem>
//               <PaginationPrevious
//                 href="#"
//                 onClick={(e) => {
//                   e.preventDefault();
//                   if (showPrevious) goPrevious();
//                 }}
//                 aria-disabled={!showPrevious}
//                 className={!showPrevious ? "opacity-40 pointer-events-none" : ""}
//               />
//             </PaginationItem>

//             {/* show the current page as a link (you can enhance to show multiple page numbers if you later have total pages) */}
//             <PaginationItem>
//               <PaginationLink href="#" onClick={(e) => e.preventDefault()}>
//                 {page}
//               </PaginationLink>
//             </PaginationItem>

//             {/* show ellipsis if there's a potential next page */}
//             {showNext && (
//               <PaginationItem>
//                 <PaginationEllipsis />
//               </PaginationItem>
//             )}

//             {showNext && (
//               <PaginationItem>
//                 <PaginationNext
//                   href="#"
//                   onClick={(e) => {
//                     e.preventDefault();
//                     goNext();
//                   }}
//                 />
//               </PaginationItem>
//             )}
//           </PaginationContent>
//         </Pagination>

//         {/* "Shop now" CTA below the grid (keeps your original motion) */}
//         <div className="mt-6 flex justify-center">
//           <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.6 }} className="mt-6 flex justify-center">
//             <a
//               href="#products"
//               aria-label="Shop now"
//               className="flex items-center justify-center gap-2 bg-black hover:bg-yellow-500 text-white font-semibold px-6 py-3 rounded-full shadow-lg transition-transform transform hover:-translate-y-1"
//             >
//               <span>Shop now</span>
//               <FiChevronRight aria-hidden="true" />
//             </a>
//           </motion.div>
//         </div>
//       </div>
//     </section>
//   );
// };