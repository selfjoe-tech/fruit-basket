// components/Category.jsx
"use client";
import React, { useRef, useState } from "react";

/**
 * CategoryPills (presentational)
 */
export function Category({ categories = [], initial = "all", onChange }) {
  const defaultIndex = initial ? categories.indexOf(initial) : 0;
  const [activeIndex, setActiveIndex] = useState(defaultIndex >= 0 ? defaultIndex : 0);
  const btnRefs = useRef([]);

  const handleClick = (i) => {
    setActiveIndex(i);
    if (typeof onChange === "function") onChange(categories[i]);
  };

  const handleKeyDown = (e, i) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = (i + 1) % categories.length;
      btnRefs.current[next]?.focus();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = (i - 1 + categories.length) % categories.length;
      btnRefs.current[prev]?.focus();
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleClick(i);
    }
  };

  return (
    <div
      className="flex gap-3 p-2 bg-transparent
                 overflow-x-auto scrollbar-hide touch-pan-x
                 md:flex-wrap md:overflow-visible"
    >
      {categories.map((cat, i) => {
        const isActive = i === activeIndex;
        return (
          <button
            key={cat + i}
            ref={(el) => (btnRefs.current[i] = el)}
            onClick={() => handleClick(i)}
            onKeyDown={(e) => handleKeyDown(e, i)}
            aria-pressed={isActive}
            className={
              "inline-flex items-center justify-center px-4 py-2 rounded-full text-sm font-medium transition " +
              (isActive
                ? "bg-emerald-800 text-white shadow-md border-transparent"
                : "bg-white text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50") +
              " whitespace-nowrap md:whitespace-normal"
            }
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
}









// // CategoryPills.jsx
// "use client";
// import React, { useRef, useState } from "react";

// /**
//  * CategoryPills
//  * Props:
//  *  - categories: string[] (required)
//  *  - initial: string (optional) initial active category
//  *  - onChange: (category) => void (optional)
//  *
//  * Behavior:
//  *  - Mobile: horizontal scroll (touch friendly)
//  *  - Desktop: wrap into multiple rows
//  */
// export function Category({ categories = [], initial, onChange }) {
//   const defaultIndex = initial ? categories.indexOf(initial) : 0;
//   const [activeIndex, setActiveIndex] = useState(defaultIndex >= 0 ? defaultIndex : 0);

//   // refs for keyboard navigation
//   const btnRefs = useRef([]);

//   const handleClick = (i) => {
//     setActiveIndex(i);
//     if (typeof onChange === "function") onChange(categories[i]);
//   };

//   const handleKeyDown = (e, i) => {
//     if (e.key === "ArrowRight") {
//       e.preventDefault();
//       const next = (i + 1) % categories.length;
//       btnRefs.current[next]?.focus();
//     } else if (e.key === "ArrowLeft") {
//       e.preventDefault();
//       const prev = (i - 1 + categories.length) % categories.length;
//       btnRefs.current[prev]?.focus();
//     } else if (e.key === "Enter" || e.key === " ") {
//       e.preventDefault();
//       handleClick(i);
//     }
//   };

//   return (
//     <div
//       className="flex gap-3 p-2 bg-transparent
//                  overflow-x-auto scrollbar-hide touch-pan-x
//                  md:flex-wrap md:overflow-visible"
//       // aria role not required but you can add role="tablist" if you want tab semantics
//     >
//       {categories.map((cat, i) => {
//         const isActive = i === activeIndex;
//         return (
//           <button
//             key={cat}
//             ref={(el) => (btnRefs.current[i] = el)}
//             onClick={() => handleClick(i)}
//             onKeyDown={(e) => handleKeyDown(e, i)}
//             aria-pressed={isActive}
//             // mobile: keep label on one line to avoid breaking pill; desktop (md+) allow wrapping
//             className={
//               "inline-flex items-center justify-center px-4 py-2 rounded-full text-sm font-medium transition " +
//               (isActive
//                 ? "bg-emerald-800 text-white shadow-md border-transparent"
//                 : "bg-white text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50") +
//               " whitespace-nowrap md:whitespace-normal"
//             }
//           >
//             {cat}
//           </button>
//         );
//       })}
//     </div>
//   );
// }








// // CategoryPills.jsx
// "use client";
// import React, { useRef, useState } from "react";

// /**
//  * CategoryPills
//  * Props:
//  *  - categories: string[] (required)
//  *  - initial: string (optional) initial active category
//  *  - onChange: (category) => void (optional)
//  */
// export function Category({ categories, initial}) {
//   const defaultIndex = initial ? categories.indexOf(initial) : 0;
//   const [activeIndex, setActiveIndex] = useState(defaultIndex >= 0 ? defaultIndex : 0);

//   // refs for keyboard navigation
//   const btnRefs = useRef([]);

//   const handleClick = (i) => {
//     setActiveIndex(i);
//   };

//   const handleKeyDown = (e, i) => {
//     if (e.key === "ArrowRight") {
//       e.preventDefault();
//       const next = (i + 1) % categories.length;
//       btnRefs.current[next]?.focus();
//     } else if (e.key === "ArrowLeft") {
//       e.preventDefault();
//       const prev = (i - 1 + categories.length) % categories.length;
//       btnRefs.current[prev]?.focus();
//     } else if (e.key === "Enter" || e.key === " ") {
//       e.preventDefault();
//       handleClick(i);
//     }
//   };

//   return (
//     <div className="flex items-center gap-3 p-2 bg-transparent">
//       {categories.map((cat, i) => {
//         const isActive = i === activeIndex;
//         return (
//           <button
//             key={cat}
//             ref={(el) => (btnRefs.current[i] = el)}
//             onClick={() => handleClick(i)}
//             onKeyDown={(e) => handleKeyDown(e, i)}
//             aria-pressed={isActive}
//             className={
//               "inline-flex items-center justify-center whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition " +
//               (isActive
//                 ? "bg-emerald-800 text-white shadow-md border-transparent"
//                 : "bg-white text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50")
//             }
//           >
//             {cat}
//           </button>
//         );
//       })}
//     </div>
//   );
// }
