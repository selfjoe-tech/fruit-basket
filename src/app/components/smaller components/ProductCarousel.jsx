// ImageCarouselWithThumbnails.jsx
"use client";
import React, { useEffect, useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

/**
 * ImageCarouselWithThumbnails
 * - Responsive: thumbnails stacked above main image on mobile, vertical on desktop
 * - Hover/click/touch selects a thumbnail and persists selection
 * - Always shows an image (first image selected on mount)
 *
 * Props:
 *  - images: string[] (required)
 *  - initialIndex: number (optional)
 *  - thumbnailSize: number (px) optional; default 72
 */
export function ProductCarousel({
  images = [],
  initialIndex = 0,
  thumbnailSize = 72,
}) {
  const thumbSize = typeof thumbnailSize === "number" && thumbnailSize > 0 ? thumbnailSize : 72;

  // safe initial index
  const getSafeInitial = () => {
    if (!Array.isArray(images) || images.length === 0) return 0;
    return Math.max(0, Math.min(initialIndex, images.length - 1));
  };

  const [selectedIndex, setSelectedIndex] = useState(getSafeInitial);
  const containerRef = useRef(null);

  // When images change, make sure index is valid
  useEffect(() => {
    if (!Array.isArray(images) || images.length === 0) {
      setSelectedIndex(0);
      return;
    }
    setSelectedIndex((cur) => {
      if (cur < 0 || cur >= images.length) return 0;
      return cur;
    });
  }, [images]);

  // keyboard nav (works when component is focused)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onKey = (e) => {
      if (!images || images.length === 0) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setSelectedIndex((s) => (s + 1) % images.length);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setSelectedIndex((s) => (s - 1 + images.length) % images.length);
      }
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
  }, [images]);

  if (!Array.isArray(images) || images.length === 0) {
    return <div className="p-6 text-center text-sm text-gray-500">No images</div>;
  }

  const activeIndex = selectedIndex;

  const selectIndex = (i) => {
    if (i < 0 || i >= images.length) return;
    setSelectedIndex(i);
  };

  return (
    // IMPORTANT: use column on mobile, row on sm+ so thumbnails stack above main on small screens
    <div
      ref={containerRef}
      tabIndex={0}
      className="w-full flex flex-col sm:flex-row items-start gap-6"
      aria-roledescription="image carousel"
    >
      {/* Mobile thumbnails (horizontal, placed first so they appear above main on mobile) */}
      <div className="sm:hidden w-full mb-2">
        <div className="flex gap-3 overflow-x-auto py-1 pr-2">
          {images.map((src, i) => (
            <button
              key={`m-thumb-${i}`}
              type="button"
              onPointerEnter={() => selectIndex(i)}
              onTouchStart={() => selectIndex(i)}
              onClick={() => selectIndex(i)}
              className={`flex-shrink-0 rounded-md overflow-hidden focus:outline-none focus:ring-2 focus:ring-yellow-300 transition-all duration-150 ${
                i === selectedIndex ? "ring-2 ring-yellow-500" : "ring-1 ring-gray-200"
              }`}
              style={{ width: `${thumbSize}px`, height: `${thumbSize}px` }}
              aria-label={`Show image ${i + 1}`}
            >
              <img src={src} alt={`thumb ${i}`} className="w-full h-full object-cover" draggable={false} />
            </button>
          ))}
        </div>
      </div>

      {/* Desktop vertical thumbnails */}
      <div className="hidden sm:flex flex-col gap-3">
        {images.map((src, i) => {
          const isActive = i === selectedIndex;
          return (
            <button
              key={`thumb-${i}`}
              type="button"
              onPointerEnter={() => selectIndex(i)}
              onTouchStart={() => selectIndex(i)}
              onClick={() => selectIndex(i)}
              className={`relative rounded-md overflow-hidden focus:outline-none focus:ring-2 focus:ring-yellow-300 transition-all duration-150 ${
                isActive ? "ring-2 ring-yellow-500" : "ring-1 ring-gray-200"
              }`}
              style={{ width: `${thumbSize}px`, height: `${thumbSize}px` }}
              aria-pressed={isActive}
              aria-label={`Show image ${i + 1}`}
            >
              <img
                src={src}
                alt={`thumbnail ${i + 1}`}
                className={`w-full h-full object-cover transform transition-transform duration-200 ${isActive ? "scale-105" : "scale-100"}`}
                draggable={false}
              />
              {isActive && (
                <span className="absolute -top-1 -right-1 bg-yellow-600 text-white text-xs px-1.5 py-0.5 rounded-full shadow">
                  ✓
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Main image area - responsive min heights prevent collapse */}
      <div
        className="relative w-full flex-1 rounded-md overflow-hidden bg-gray-50 min-h-[260px] sm:min-h-[420px] flex items-center justify-center"
        aria-live="polite"
      >
        {/* Render only the active image (robust on mobile) */}
        <img
          key={`main-${activeIndex}`}
          src={images[activeIndex]}
          alt={`slide ${activeIndex + 1}`}
          className="w-full h-full object-contain"
          draggable={false}
        />

        {/* Left arrow */}
        <button
          type="button"
          onClick={() => setSelectedIndex((s) => (s - 1 + images.length) % images.length)}
          aria-label="Previous image"
          className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 text-black rounded-full p-2 shadow-md hover:scale-105 transition"
        >
          <FiChevronLeft size={20} />
        </button>

        {/* Right arrow */}
        <button
          type="button"
          onClick={() => setSelectedIndex((s) => (s + 1) % images.length)}
          aria-label="Next image"
          className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 text-black rounded-full p-2 shadow-md hover:scale-105 transition"
        >
          <FiChevronRight size={20} />
        </button>

        {/* Pagination indicator */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/40 text-white text-xs px-3 py-1 rounded-full">
          {activeIndex + 1}/{images.length}
        </div>
      </div>
    </div>
  );
}
