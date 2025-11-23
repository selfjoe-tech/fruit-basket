// components/MobileSearchDrawer.jsx
"use client";

import React, { useEffect, useRef, useState } from "react";
import { FiArrowLeft } from "react-icons/fi";
import { useRouter } from "next/navigation";
import SearchBar from "../SearchBar";
import SearchHistoryBadge from "./SearchHistoryBadge";
import Suggestions from "./Suggestions";
import { useStore } from "@/app/lib/ZustandManager"; // if you need store later (optional)

// shadcn Drawer wrapper (adjust path if different in your repo)
import { Drawer, DrawerContent } from "@/components/ui/drawer";

/**
 * MobileSearchDrawer (full-screen mobile drawer)
 * props: open, onClose, resetKey
 */
export default function MobileSearchDrawer({ open = false, onClose = () => {}, resetKey = 0 }) {
  const router = useRouter();

  // don't render on server
  if (typeof window === "undefined") return null;

  const [history, setHistory] = useState([]);
  const STORAGE_KEY = "search_history";
  const mountedRef = useRef(false);

  // load history when drawer opens
  useEffect(() => {
    if (!open) return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      setHistory(Array.isArray(parsed) ? parsed : []);
    } catch (err) {
      console.error("Failed to load search history:", err);
      setHistory([]);
    }
  }, [open]);

  // lock body scroll and ESC handling while open
  useEffect(() => {
    if (!open) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = originalOverflow;
    };
  }, [open, onClose]);

  // persist helper
  const saveHistory = (arr) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
    } catch (err) {
      console.error("Unable to save history", err);
    }
  };

  const addHistory = (q) => {
    const term = (q || "").trim();
    if (!term) return;
    setHistory((prev) => {
      const deduped = [term, ...prev.filter((t) => t.toLowerCase() !== term.toLowerCase())];
      const limited = deduped.slice(0, 20);
      saveHistory(limited);
      return limited;
    });
  };

  const removeHistoryItem = (term) => {
    setHistory((prev) => {
      const next = prev.filter((t) => t !== term);
      saveHistory(next);
      return next;
    });
  };

  const clearAll = () => {
    setHistory([]);
    saveHistory([]);
  };

  const handleSearchSubmit = (q) => {
    const term = (q || "").trim();
    if (!term) return;
    addHistory(term);
    onClose();
    const href = `/search?q=${encodeURIComponent(term)}`;
    router.push(href);
  };

  const handleHistoryClick = (term) => {
    handleSearchSubmit(term);
  };

  // Drawer open-change handler
  const handleOpenChange = (nextOpen) => {
    if (!nextOpen) onClose();
  };

  return (
    <Drawer open={open} onOpenChange={handleOpenChange}>
      <DrawerContent className="sm:hidden fixed inset-0 z-50 transform transition-transform duration-240 ease-out">
        {/* container fills viewport and is scrollable */}
        <div className="flex flex-col h-full bg-white/95 backdrop-blur-md shadow-lg border-t border-gray-100 overflow-hidden">
          {/* top bar: back button + SearchBar */}
          <div className="flex items-center gap-3 px-4 py-3 border-b">
            <button
              type="button"
              aria-label="Close search"
              onClick={onClose}
              className="p-2 rounded-md hover:bg-gray-100 transition focus:outline-none focus:ring-2 focus:ring-yellow-300"
            >
              <FiArrowLeft className="w-5 h-5 text-gray-700" />
            </button>

            <div className="flex-1">
              <SearchBar
                placeholder="Search products, categories..."
                onSearch={(q) => handleSearchSubmit(q)}
                autoFocus={open}
                resetKey={resetKey}
              />
            </div>
          </div>

          {/* content area: recent searches badges + suggestions */}
          <div className="px-4 py-4 overflow-auto h-full">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-semibold text-gray-800">Recent searches</h4>
              <div className="flex items-center gap-3">
                {history.length > 0 && (
                  <button onClick={clearAll} className="text-xs text-gray-500 hover:underline">
                    Clear
                  </button>
                )}
                <div className="text-xs text-gray-400">Tap a term to search</div>
              </div>
            </div>

            <div className="flex flex-wrap items-start">
              {history.length === 0 ? (
                <div className="text-xs text-gray-500">No recent searches yet</div>
              ) : (
                history.map((term) => (
                  <SearchHistoryBadge
                    key={term}
                    label={term}
                    onClick={() => handleHistoryClick(term)}
                    onRemove={() => removeHistoryItem(term)}
                  />
                ))
              )}
            </div>

            {/* optional quick suggestions */}
            <Suggestions />

            {/* filler space so the area is comfortable on taller screens */}
            <div style={{ height: 48 }} />
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}




// // components/MobileSearchDrawer.jsx
// "use client";

// import React, { useEffect, useRef, useState } from "react";
// import { FiArrowLeft } from "react-icons/fi";
// import { useRouter } from "next/navigation";
// import SearchBar from "../SearchBar";
// import SearchHistoryBadge from "./SearchHistoryBadge";
// import Suggestions from "./Suggestions"
// /**
//  * MobileSearchDrawer (full-screen mobile drawer)
//  * props: open, onClose, resetKey
//  */
// export default function MobileSearchDrawer({ open = false, onClose = () => {}, resetKey = 0 }) {
//   const router = useRouter();
//   const [history, setHistory] = useState([]);
//   const STORAGE_KEY = "search_history";
//   const mountedRef = useRef(false);

//   // load history when drawer opens
//   useEffect(() => {
//     if (!open) return;
//     if (typeof window === "undefined") return;
//     try {
//       const raw = window.localStorage.getItem(STORAGE_KEY);
//       const parsed = raw ? JSON.parse(raw) : [];
//       setHistory(Array.isArray(parsed) ? parsed : []);
//     } catch (err) {
//       console.error("Failed to load search history:", err);
//       setHistory([]);
//     }
//   }, [open]);

//   // lock body scroll and ESC handling while open
//   useEffect(() => {
//     if (!open) return;
//     const originalOverflow = document.body.style.overflow;
//     document.body.style.overflow = "hidden";

//     const onKey = (e) => {
//       if (e.key === "Escape") onClose();
//     };
//     window.addEventListener("keydown", onKey);
//     return () => {
//       window.removeEventListener("keydown", onKey);
//       document.body.style.overflow = originalOverflow;
//     };
//   }, [open, onClose]);

//   // persist helper
//   const saveHistory = (arr) => {
//     try {
//       window.localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
//     } catch (err) {
//       console.error("Unable to save history", err);
//     }
//   };

//   const addHistory = (q) => {
//     const term = (q || "").trim();
//     if (!term) return;
//     setHistory((prev) => {
//       const deduped = [term, ...prev.filter((t) => t.toLowerCase() !== term.toLowerCase())];
//       const limited = deduped.slice(0, 20);
//       saveHistory(limited);
//       return limited;
//     });
//   };

//   const removeHistoryItem = (term) => {
//     setHistory((prev) => {
//       const next = prev.filter((t) => t !== term);
//       saveHistory(next);
//       return next;
//     });
//   };

//   const clearAll = () => {
//     setHistory([]);
//     saveHistory([]);
//   };

//   const handleSearchSubmit = (q) => {
//     const term = (q || "").trim();
//     if (!term) return;
//     addHistory(term);
//     onClose();
//     const href = `/search?q=${encodeURIComponent(term)}`;
//     router.push(href);
//   };

//   const handleHistoryClick = (term) => {
//     handleSearchSubmit(term);
//   };

//   // don't render on server
//   if (typeof window === "undefined") return null;

//   return (
//     <>
//       {/* overlay */}
//       <div
//         aria-hidden={!open}
//         className={`fixed inset-0 bg-black/40 z-40 transition-opacity duration-200 ${open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
//         onClick={onClose}
//       />

//       {/* full-screen drawer (mobile only) */}
//       <div
//         role="dialog"
//         aria-modal="true"
//         aria-hidden={!open}
//         className={`fixed inset-0 z-50 sm:hidden transform transition-transform duration-240 ease-out`}
//         style={{
//           // animate from bottom to full screen; translateY still works for full-screen slide-up
//           transform: open ? "translateY(0%)" : "translateY(100%)",
//         }}
//       >
//         {/* container fills viewport and is scrollable */}
//         <div className="flex flex-col h-full bg-white/95 backdrop-blur-md shadow-lg border-t border-gray-100 overflow-hidden">
//           {/* top bar: back button + SearchBar */}
//           <div className="flex items-center gap-3 px-4 py-3 border-b">
//             <button
//               type="button"
//               aria-label="Close search"
//               onClick={onClose}
//               className="p-2 rounded-md hover:bg-gray-100 transition focus:outline-none focus:ring-2 focus:ring-yellow-300"
//             >
//               <FiArrowLeft className="w-5 h-5 text-gray-700" />
//             </button>

//             <div className="flex-1">
//               <SearchBar
//                 placeholder="Search products, categories..."
//                 onSearch={(q) => handleSearchSubmit(q)}
//                 autoFocus={open}
//                 resetKey={resetKey}
//               />
//             </div>
//           </div>

//           {/* content area: recent searches badges + suggestions */}
//           <div className="px-4 py-4 overflow-auto h-full">
//             <div className="flex items-center justify-between mb-3">
//               <h4 className="text-sm font-semibold text-gray-800">Recent searches</h4>
//               <div className="flex items-center gap-3">
//                 {history.length > 0 && (
//                   <button onClick={clearAll} className="text-xs text-gray-500 hover:underline">
//                     Clear
//                   </button>
//                 )}
//                 <div className="text-xs text-gray-400">Tap a term to search</div>
//               </div>
//             </div>

//             <div className="flex flex-wrap items-start">
//               {history.length === 0 ? (
//                 <div className="text-xs text-gray-500">No recent searches yet</div>
//               ) : (
//                 history.map((term) => (
//                   <SearchHistoryBadge
//                     key={term}
//                     label={term}
//                     onClick={() => handleHistoryClick(term)}
//                     onRemove={() => removeHistoryItem(term)}
//                   />
//                 ))
//               )}
//             </div>

//             {/* optional quick suggestions */}
//                 <Suggestions />
            

//             {/* filler space so the area is comfortable on taller screens */}
//             <div style={{ height: 48 }} />
//           </div>
//         </div>
//       </div>
//     </>
//   );
// }
