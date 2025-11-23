// components/SearchBar.jsx
"use client";
import React, { useEffect, useRef, useState } from "react";
import { FiSearch, FiX } from "react-icons/fi";
import { useRouter, useSearchParams } from "next/navigation";

/**
 * SearchBar - lightweight search UI that also redirects to /shop?name=...&category=...
 */
export default function SearchBar({
  placeholder = "Search products, categories...",
  onSearch = null, // optional callback
  fetchSuggestions = null,
  minChars = 2,
  debounceMs = 300,
  className = "",
  autoFocus = false,
  resetKey = 0,
}) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [highlight, setHighlight] = useState(-1);
  const inputRef = useRef(null);
  const listboxRef = useRef(null);
  const debounceRef = useRef(null);

  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (autoFocus) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [autoFocus]);

  useEffect(() => {
    setQuery("");
    setSuggestions([]);
    setIsOpen(false);
    setHighlight(-1);
  }, [resetKey]);

  useEffect(() => {
    if (!fetchSuggestions) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (query.trim().length < minChars) {
      setSuggestions([]);
      setIsOpen(false);
      setLoading(false);
      setHighlight(-1);
      return;
    }

    setLoading(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const results = await fetchSuggestions(query.trim());
        setSuggestions(Array.isArray(results) ? results : []);
        setIsOpen(true);
        setHighlight(-1);
      } catch (err) {
        console.error("fetchSuggestions error", err);
        setSuggestions([]);
        setIsOpen(false);
      } finally {
        setLoading(false);
      }
    }, debounceMs);

    return () => clearTimeout(debounceRef.current);
  }, [query, fetchSuggestions, debounceMs, minChars]);

  useEffect(() => {
    const onDocumentClick = (e) => {
      if (
        listboxRef.current &&
        !listboxRef.current.contains(e.target) &&
        inputRef.current &&
        !inputRef.current.contains(e.target)
      ) {
        setIsOpen(false);
        setHighlight(-1);
      }
    };
    document.addEventListener("click", onDocumentClick);
    return () => document.removeEventListener("click", onDocumentClick);
  }, []);

  const handleInput = (e) => setQuery(e.target.value);

  const performNavigationSearch = (q) => {
    // preserve any existing category param in URL
    const currentCategory = searchParams?.get("category") ?? searchParams?.get("cat") ?? "";
    const params = new URLSearchParams();
    if (q) params.set("name", q);
    if (currentCategory) params.set("category", currentCategory);
    // push to /shop (user expects to navigate)
    router.push(`/shop?${params.toString()}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!isOpen) setIsOpen(true);
      setHighlight((h) => Math.min(h + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (isOpen && highlight >= 0 && suggestions[highlight]) {
        selectSuggestion(suggestions[highlight]);
      } else {
        if (typeof onSearch === "function") onSearch(query.trim());
        performNavigationSearch(query.trim());
        setIsOpen(false);
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
      setHighlight(-1);
    }
  };

  const selectSuggestion = (item) => {
    const val = typeof item === "string" ? item : item.value ?? item.label ?? "";
    setQuery(val);
    setIsOpen(false);
    setHighlight(-1);
    if (typeof onSearch === "function") onSearch(val);
    performNavigationSearch(val);
  };

  const clear = () => {
    setQuery("");
    setSuggestions([]);
    setIsOpen(false);
    setHighlight(-1);
    inputRef.current?.focus();
  };

  return (
    <div className={`relative max-w-xl w-full ${className}`}>
      <label htmlFor="search-input" className="sr-only">Search</label>

      <div className="flex items-center gap-3 bg-white border border-gray-200 rounded-full px-3 py-2 shadow-sm">
        <FiSearch className="text-gray-400" />
        <input
          id="search-input"
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          onFocus={() => { if (suggestions.length) setIsOpen(true); }}
          placeholder={placeholder}
          aria-autocomplete={fetchSuggestions ? "list" : "none"}
          aria-controls="search-suggestions"
          aria-expanded={isOpen}
          aria-activedescendant={highlight >= 0 ? `sugg-${highlight}` : undefined}
          className="flex-1 bg-transparent outline-none text-sm text-gray-800 placeholder-gray-400"
        />

        {query && (
          <button onClick={clear} aria-label="Clear search" className="p-2 rounded-full hover:bg-gray-100 text-gray-600">
            <FiX />
          </button>
        )}

        <button
          onClick={() => {
            if (typeof onSearch === "function") onSearch(query.trim());
            performNavigationSearch(query.trim());
          }}
          aria-label="Submit search"
          className="px-3 py-1 rounded-full bg-black text-white text-sm font-medium hover:opacity-95"
        >
          Search
        </button>
      </div>

      {/* Suggestions dropdown */}
      {fetchSuggestions && isOpen && suggestions.length > 0 && (
        <ul
          id="search-suggestions"
          role="listbox"
          ref={listboxRef}
          className="absolute z-50 mt-2 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-56 overflow-auto py-1"
        >
          {suggestions.map((s, i) => {
            const label = typeof s === "string" ? s : s.label ?? s.value ?? "";
            const active = i === highlight;
            return (
              <li
                id={`sugg-${i}`}
                key={i}
                role="option"
                aria-selected={active}
                onMouseDown={(e) => { e.preventDefault(); selectSuggestion(s); }}
                onMouseEnter={() => setHighlight(i)}
                className={`cursor-pointer px-4 py-2 text-sm ${active ? "bg-gray-100" : "hover:bg-gray-50"}`}
              >
                {label}
              </li>
            );
          })}
        </ul>
      )}

      {fetchSuggestions && loading && <div className="absolute right-3 top-[50%] -translate-y-1/2 text-xs text-gray-500">Loading…</div>}
    </div>
  );
}













// // components/SearchBar.jsx
// "use client";
// import React, { useEffect, useRef, useState } from "react";
// import { FiSearch, FiX } from "react-icons/fi";

// /**
//  * SearchBar
//  * Props:
//  *  - placeholder
//  *  - onSearch
//  *  - fetchSuggestions
//  *  - minChars
//  *  - debounceMs
//  *  - className
//  *  - autoFocus (boolean) -> will focus input when true
//  *  - resetKey (any) -> when this value changes, the input is cleared
//  */
// export default function SearchBar({
//   placeholder = "Search products, categories...",
//   onSearch = (q) => console.log("search:", q),
//   fetchSuggestions = null,
//   minChars = 2,
//   debounceMs = 300,
//   className = "",
//   autoFocus = false,
//   resetKey = 0,
// }) {
//   const [query, setQuery] = useState("");
//   const [suggestions, setSuggestions] = useState([]);
//   const [isOpen, setIsOpen] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [highlight, setHighlight] = useState(-1);
//   const inputRef = useRef(null);
//   const listboxRef = useRef(null);
//   const debounceRef = useRef(null);

//   // Focus when autoFocus toggles true
//   useEffect(() => {
//     if (autoFocus) {
//       // small timeout to ensure input is mounted
//       setTimeout(() => inputRef.current?.focus(), 50);
//     }
//   }, [autoFocus]);

//   // Reset input when resetKey changes
//   useEffect(() => {
//     setQuery("");
//     setSuggestions([]);
//     setIsOpen(false);
//     setHighlight(-1);
//   }, [resetKey]);

//   // Debounced suggestions fetch (unchanged)
//   useEffect(() => {
//     if (!fetchSuggestions) return;
//     if (debounceRef.current) clearTimeout(debounceRef.current);

//     if (query.trim().length < minChars) {
//       setSuggestions([]);
//       setIsOpen(false);
//       setLoading(false);
//       setHighlight(-1);
//       return;
//     }

//     setLoading(true);
//     debounceRef.current = setTimeout(async () => {
//       try {
//         const results = await fetchSuggestions(query.trim());
//         setSuggestions(Array.isArray(results) ? results : []);
//         setIsOpen(true);
//         setHighlight(-1);
//       } catch (err) {
//         console.error("fetchSuggestions error", err);
//         setSuggestions([]);
//         setIsOpen(false);
//       } finally {
//         setLoading(false);
//       }
//     }, debounceMs);

//     return () => clearTimeout(debounceRef.current);
//   }, [query, fetchSuggestions, debounceMs, minChars]);

//   // Close dropdown if click outside
//   useEffect(() => {
//     const onDocumentClick = (e) => {
//       if (
//         listboxRef.current &&
//         !listboxRef.current.contains(e.target) &&
//         inputRef.current &&
//         !inputRef.current.contains(e.target)
//       ) {
//         setIsOpen(false);
//         setHighlight(-1);
//       }
//     };
//     document.addEventListener("click", onDocumentClick);
//     return () => document.removeEventListener("click", onDocumentClick);
//   }, []);

//   const handleInput = (e) => {
//     setQuery(e.target.value);
//   };

//   const handleKeyDown = (e) => {
//     if (e.key === "ArrowDown") {
//       e.preventDefault();
//       if (!isOpen) setIsOpen(true);
//       setHighlight((h) => Math.min(h + 1, suggestions.length - 1));
//     } else if (e.key === "ArrowUp") {
//       e.preventDefault();
//       setHighlight((h) => Math.max(h - 1, 0));
//     } else if (e.key === "Enter") {
//       e.preventDefault();
//       if (isOpen && highlight >= 0 && suggestions[highlight]) {
//         selectSuggestion(suggestions[highlight]);
//       } else {
//         onSearch(query.trim());
//         setIsOpen(false);
//       }
//     } else if (e.key === "Escape") {
//       setIsOpen(false);
//       setHighlight(-1);
//     }
//   };

//   const selectSuggestion = (item) => {
//     const val = typeof item === "string" ? item : item.value ?? item.label ?? "";
//     setQuery(val);
//     setIsOpen(false);
//     setHighlight(-1);
//     onSearch(val);
//   };

//   const clear = () => {
//     setQuery("");
//     setSuggestions([]);
//     setIsOpen(false);
//     setHighlight(-1);
//     inputRef.current?.focus();
//   };

//   return (
//     <div className={`relative max-w-xl w-full ${className}`}>
//       <label htmlFor="search-input" className="sr-only">
//         Search
//       </label>

//       <div className="flex items-center gap-3 bg-white border border-gray-200 rounded-full px-3 py-2 shadow-sm">
//         <FiSearch className="text-gray-400" />
//         <input
//           id="search-input"
//           ref={inputRef}
//           type="text"
//           value={query}
//           onChange={handleInput}
//           onKeyDown={handleKeyDown}
//           onFocus={() => {
//             if (suggestions.length) setIsOpen(true);
//           }}
//           placeholder={placeholder}
//           aria-autocomplete={fetchSuggestions ? "list" : "none"}
//           aria-controls="search-suggestions"
//           aria-expanded={isOpen}
//           aria-activedescendant={highlight >= 0 ? `sugg-${highlight}` : undefined}
//           className="flex-1 bg-transparent outline-none text-sm text-gray-800 placeholder-gray-400"
//         />

//         {query && 
//             <button onClick={clear} aria-label="Clear search" className="p-2 rounded-full hover:bg-gray-100 text-gray-600">
//                 <FiX />
//             </button>
//         }
          
        
//           <button onClick={() => onSearch(query.trim())} aria-label="Submit search" className="px-3 py-1 rounded-full bg-black text-white text-sm font-medium hover:opacity-95">
//             Search
//           </button>
        
//       </div>

//       {/* Suggestions dropdown */}
//       {fetchSuggestions && isOpen && suggestions.length > 0 && (
//         <ul
//           id="search-suggestions"
//           role="listbox"
//           ref={listboxRef}
//           className="absolute z-50 mt-2 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-56 overflow-auto py-1"
//         >
//           {suggestions.map((s, i) => {
//             const label = typeof s === "string" ? s : s.label ?? s.value ?? "";
//             const active = i === highlight;
//             return (
//               <li
//                 id={`sugg-${i}`}
//                 key={i}
//                 role="option"
//                 aria-selected={active}
//                 onMouseDown={(e) => {
//                   e.preventDefault();
//                   selectSuggestion(s);
//                 }}
//                 onMouseEnter={() => setHighlight(i)}
//                 className={`cursor-pointer px-4 py-2 text-sm ${active ? "bg-gray-100" : "hover:bg-gray-50"}`}
//               >
//                 {label}
//               </li>
//             );
//           })}
//         </ul>
//       )}

//       {fetchSuggestions && loading && <div className="absolute right-3 top-[50%] -translate-y-1/2 text-xs text-gray-500">Loading…</div>}
//     </div>
//   );
// }
