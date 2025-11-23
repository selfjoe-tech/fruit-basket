"use client";
import React, { useEffect, useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

/**
 * PremiumCarousel.jsx (mobile-first)
 * - mobile height is smaller (50vh) and expands on larger screens (sm:65vh)
 * - arrows hidden on small screens (swipe + indicators are primary mobile navigation)
 * - retains autoplay, keyboard and swipe support
 */

export default function PremiumCarousel({
  slides = null,
  autoplayInterval = 6000, // ms
  showIndicators = true,
  showArrows = true,
}) {
  const defaultSlides = [
    {
      id: 1,
      image: "/the_fruit_basket_banner.jpg",
      title: "Hand-picked Organic Produce",
      subtitle: "From local farms to your door — freshness guaranteed",
      ctaText: "Shop the Collection",
      ctaHref: "#shop",
    },
    {
      id: 2,
      image: "/rainbow-fruits.png",
      title: "Seasonal Flavours Curated",
      subtitle: "Discover limited-run boxes each season",
      ctaText: "Explore Boxes",
      ctaHref: "#boxes",
    },
    {
      id: 3,
      image: "/products/oranges.jpg",
      title: "Sustainably Grown",
      subtitle: "Ethical farming, premium taste",
      ctaText: "Learn More",
      ctaHref: "#about",
    },
  ];

  const items = slides && slides.length ? slides : defaultSlides;
  const total = items.length;

  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const containerRef = useRef(null);
  const autoplayRef = useRef(null);

  // Autoplay (pause when isPaused)
  useEffect(() => {
    if (!autoplayInterval || isPaused) return;
    autoplayRef.current = setInterval(() => {
      setIndex((i) => (i + 1) % total);
    }, autoplayInterval);
    return () => clearInterval(autoplayRef.current);
  }, [autoplayInterval, isPaused, total]);

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePrev = () => setIndex((i) => (i - 1 + total) % total);
  const handleNext = () => setIndex((i) => (i + 1) % total);
  const goTo = (i) => setIndex(i % total);

  // Touch / swipe support
  const touchStartX = useRef(0);
  const touchCurrentX = useRef(0);

  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    setIsPaused(true);
  };
  const onTouchMove = (e) => {
    touchCurrentX.current = e.touches[0].clientX;
  };
  const onTouchEnd = () => {
    const dx = touchStartX.current - touchCurrentX.current;
    const threshold = 40; // min px to count as swipe
    if (dx > threshold) handleNext();
    if (dx < -threshold) handlePrev();
    touchStartX.current = 0;
    touchCurrentX.current = 0;
    setTimeout(() => setIsPaused(false), 300);
  };

  return (
    <div
      ref={containerRef}
      className="w-full h-[50vh] sm:h-[65vh] relative overflow-hidden bg-black text-white"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      aria-roledescription="carousel"
    >
      {/* Slider track */}
      <div
        className="h-full flex transition-transform duration-700 ease-in-out"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {items.map((slide, i) => (
          <div
            key={slide.id ?? i}
            className="relative w-full h-full flex-shrink-0 flex items-center justify-center"
          >
            {/* Background image (img used for broad compatibility) */}
            <img
              src={slide.image}
              alt={slide.title}
              className="absolute inset-0 w-full h-full object-cover brightness-90"
            />

            {/* Subtle overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/10 to-black/40" />

            {/* Content card */}
            <div className="relative z-10 max-w-4xl px-6 md:px-12">
              <div className="mx-auto backdrop-blur-sm bg-white/10 border border-white/8 rounded-2xl p-6 md:p-10 shadow-xl max-w-3xl text-center">
                <h3 className="text-xl sm:text-2xl md:text-4xl font-serif font-semibold tracking-tight mb-2">
                  {slide.title}
                </h3>
                <p className="text-xs sm:text-sm md:text-lg text-white/90 mb-4">{slide.subtitle}</p>
                {slide.ctaText && (
                  <a
                    href={slide.ctaHref || "#"}
                    className="inline-flex items-center gap-3 bg-white text-black px-4 py-2 sm:px-6 sm:py-3 rounded-full font-medium shadow-md hover:scale-[1.02] transition-transform"
                    aria-label={slide.ctaText}
                  >
                    <span className="text-sm sm:text-base">{slide.ctaText}</span>
                    <FiChevronRight aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Left / right arrows - hidden on small screens (mobile uses swipe) */}
      {showArrows && (
        <>
          <button
            onClick={handlePrev}
            className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 rounded-full bg-black/40 backdrop-blur-sm border border-white/10 flex items-center justify-center text-white hover:bg-white/10 shadow-lg transition"
            aria-label="Previous slide"
          >
            <FiChevronLeft size={18} />
          </button>

          <button
            onClick={handleNext}
            className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 rounded-full bg-black/40 backdrop-blur-sm border border-white/10 flex items-center justify-center text-white hover:bg-white/10 shadow-lg transition"
            aria-label="Next slide"
          >
            <FiChevronRight size={18} />
          </button>
        </>
      )}

      {/* Indicators */}
      {showIndicators && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
          {items.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              className={`rounded-full transition-all ${i === index ? "w-8 h-2 rounded-md bg-white" : "w-2 h-2 bg-white/40"}`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}







// "use client";
// import React, { useEffect, useRef, useState } from 'react';
// import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

// /**
//  * PremiumCarousel.jsx
//  * - Full-width, half-viewport-height modern carousel UI using Tailwind CSS.
//  * - Smooth transitions, autoplay, arrows, indicators, keyboard + swipe support.
//  * - Visual style aims for a "premium / expensive" look: large imagery, soft glass caption card,
//  *   subtle shadows, and gentle motion.
//  *
//  * Usage:
//  *  <PremiumCarousel slides={slidesArray} autoplayInterval={6000} />
//  *
//  * Each slide: { id, image, title, subtitle, ctaText, ctaHref }
//  *
//  * Notes:
//  * - Requires `react-icons` for arrow icons: `npm i react-icons` (or yarn add react-icons)
//  * - Make sure Tailwind is configured in your app.
//  */

// export default function PremiumCarousel({
//   slides = null,
//   autoplayInterval = 6000, // ms
//   showIndicators = true,
//   showArrows = true,
// }) {
//   const defaultSlides = [
//     {
//       id: 1,
//       image: '/the_fruit_basket_banner.jpg',
//       title: 'Hand-picked Organic Produce',
//       subtitle: 'From local farms to your door — freshness guaranteed',
//       ctaText: 'Shop the Collection',
//       ctaHref: '#shop',
//     },
//     {
//       id: 2,
//       image: '/rainbow-fruits.png',
//       title: 'Seasonal Flavours Curated',
//       subtitle: 'Discover limited-run boxes each season',
//       ctaText: 'Explore Boxes',
//       ctaHref: '#boxes',
//     },
//     {
//       id: 3,
//       image: '/products/oranges.jpg',
//       title: 'Sustainably Grown',
//       subtitle: 'Ethical farming, premium taste',
//       ctaText: 'Learn More',
//       ctaHref: '#about',
//     },
//   ];

//   const items = slides && slides.length ? slides : defaultSlides;
//   const total = items.length;

//   const [index, setIndex] = useState(0);
//   const [isPaused, setIsPaused] = useState(false);
//   const containerRef = useRef(null);
//   const autoplayRef = useRef(null);

//   // Autoplay
//   useEffect(() => {
//     if (!autoplayInterval || isPaused) return;
//     autoplayRef.current = setInterval(() => {
//       setIndex((i) => (i + 1) % total);
//     }, autoplayInterval);
//     return () => clearInterval(autoplayRef.current);
//   }, [autoplayInterval, isPaused, total]);

//   // Keyboard navigation
//   useEffect(() => {
//     const onKey = (e) => {
//       if (e.key === 'ArrowRight') handleNext();
//       if (e.key === 'ArrowLeft') handlePrev();
//     };
//     window.addEventListener('keydown', onKey);
//     return () => window.removeEventListener('keydown', onKey);
//   });

//   const handlePrev = () => setIndex((i) => (i - 1 + total) % total);
//   const handleNext = () => setIndex((i) => (i + 1) % total);
//   const goTo = (i) => setIndex(i % total);

//   // Touch / swipe support
//   const touchStartX = useRef(0);
//   const touchCurrentX = useRef(0);

//   const onTouchStart = (e) => {
//     touchStartX.current = e.touches[0].clientX;
//     setIsPaused(true);
//   };
//   const onTouchMove = (e) => {
//     touchCurrentX.current = e.touches[0].clientX;
//   };
//   const onTouchEnd = () => {
//     const dx = touchStartX.current - touchCurrentX.current;
//     const threshold = 40; // min px to count as swipe
//     if (dx > threshold) handleNext();
//     if (dx < -threshold) handlePrev();
//     touchStartX.current = 0;
//     touchCurrentX.current = 0;
//     setTimeout(() => setIsPaused(false), 300);
//   };

//   return (
//     <div
//       ref={containerRef}
//       className="w-full h-[65vh] relative overflow-hidden bg-black text-white"
//       onMouseEnter={() => setIsPaused(true)}
//       onMouseLeave={() => setIsPaused(false)}
//       onTouchStart={onTouchStart}
//       onTouchMove={onTouchMove}
//       onTouchEnd={onTouchEnd}
//       aria-roledescription="carousel"
//     >
//       {/* Slider track */}
//       <div
//         className="h-full flex transition-transform duration-700 ease-in-out"
//         style={{ transform: `translateX(-${index * 100}%)` }}
//       >
//         {items.map((slide, i) => (
//           <div
//             key={slide.id || i}
//             className="relative w-full h-full flex-shrink-0 flex items-center justify-center"
//           >
//             {/* Background image */}
//             <img
//               src={slide.image}
//               alt={slide.title}
//               className="absolute inset-0 w-full h-full object-cover brightness-90"
//             />

//             {/* Subtle overlay */}
//             <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/10 to-black/40" />

//             {/* Content card */}
//             <div className="relative z-10 max-w-4xl px-6 md:px-12">
//               <div className="mx-auto backdrop-blur-sm bg-white/10 border border-white/8 rounded-2xl p-6 md:p-10 shadow-xl max-w-3xl text-center">
//                 <h3 className="text-2xl md:text-4xl font-serif font-semibold tracking-tight mb-2">
//                   {slide.title}
//                 </h3>
//                 <p className="text-sm md:text-lg text-white/90 mb-4">{slide.subtitle}</p>
//                 {slide.ctaText && (
//                   <a
//                     href={slide.ctaHref || '#'}
//                     className="inline-flex items-center gap-3 bg-white text-black px-6 py-3 rounded-full font-medium shadow-md hover:scale-[1.02] transition-transform"
//                     aria-label={slide.ctaText}
//                   >
//                     <span>{slide.ctaText}</span>
//                     <FiChevronRight aria-hidden="true" />
//                   </a>
//                 )}
//               </div>
//             </div>
//           </div>
//         ))}
//       </div>

//       {/* Left / right arrows */}
//       {showArrows && (
//         <>
//           <button
//             onClick={handlePrev}
//             className="absolute left-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/40 backdrop-blur-sm border border-white/10 flex items-center justify-center text-white hover:bg-white/10 shadow-lg transition"
//             aria-label="Previous slide"
//           >
//             <FiChevronLeft size={20} />
//           </button>

//           <button
//             onClick={handleNext}
//             className="absolute right-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/40 backdrop-blur-sm border border-white/10 flex items-center justify-center text-white hover:bg-white/10 shadow-lg transition"
//             aria-label="Next slide"
//           >
//             <FiChevronRight size={20} />
//           </button>
//         </>
//       )}

//       {/* Indicators */}
//       {showIndicators && (
//         <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3">
//           {items.map((_, i) => (
//             <button
//               key={i}
//               onClick={() => goTo(i)}
//               className={`w-3 h-3 rounded-full transition-all ${
//                 i === index ? 'w-9 bg-white' : 'bg-white/40'
//               }`}
//               aria-label={`Go to slide ${i + 1}`}
//             />
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }
