"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { BackgroundGradientAnimation } from "@/components/ui/background-gradient-animation";
import { useRouter, useSearchParams } from "next/navigation";



function WelcomePageComponent() {
  const router = useRouter();
  const params = useSearchParams(); // client-safe
  const [name, setName] = useState("Guest");

  // Grab name from query string on client (useSearchParams is available in client components)
  useEffect(() => {
    try {
      const q = params?.get("name") ?? "";
      if (q && q.trim().length > 0) {
        // decode just in case it's urlencoded
        setName(decodeURIComponent(q.trim()));
      }
    } catch (e) {
      // ignore in non-browser env (defensive)
      console.error(e);
    }
  }, [params]);

  const words = useMemo(() => ["Welcome,", name], [name]);

  const fadeDuration = 0.8;
  const gapAfterFullyVisible = 0.8;
  const totalGapMs = (fadeDuration + gapAfterFullyVisible) * 1000;

  const [visibleCount, setVisibleCount] = useState(0);

  // Reveal loop
  useEffect(() => {
    let mounted = true;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let idx = 0;

    const revealNext = () => {
      if (!mounted) return;
      idx += 1;
      setVisibleCount(idx);
      if (idx < words.length) {
        timer = setTimeout(revealNext, totalGapMs);
      }
    };

    revealNext();

    return () => {
      mounted = false;
      if (timer) clearTimeout(timer);
    };
  }, [words, totalGapMs]);

  // Redirect after N ms (client-side via router)
  useEffect(() => {
    const REDIRECT_AFTER_MS = 7000;
    const t = setTimeout(() => {
      const origin = params?.get("origin");
      const redirectPath = params?.get("redirect") ?? "";
      try {
        if (origin) {
          // route to admin area (ensure you sanitize/validate redirectPath)
          router.replace(`/admin/${redirectPath}`);
        } else {
          router.replace("/");
        }
      } catch (err) {
        console.error("router.replace error", err);
      }
    }, REDIRECT_AFTER_MS);

    return () => clearTimeout(t);
  }, [params, router]);

  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: fadeDuration, ease: [0.22, 1, 0.36, 1] },
    },
  };

  const aceternityProps = {
    gradientBackgroundStart: "rgb(34,197,94)", // green
    gradientBackgroundEnd: "rgb(245,158,11)", // orange
    firstColor: "34, 197, 94",
    secondColor: "245, 158, 11",
    size: "120%",
    blendingValue: "hard-light",
    interactive: true,
    containerClassName: "min-h-screen",
  };

  return (
    <BackgroundGradientAnimation {...aceternityProps}>
      <div className="min-h-screen w-full flex items-center justify-center">
        <div className="relative z-50 flex flex-col items-center justify-center text-center px-6 pointer-events-none">
          {words.map((w, i) => {
            const isVisible = i < visibleCount;
            return (
              <motion.div
                key={`${w}-${i}`}
                initial="hidden"
                animate={isVisible ? "show" : "hidden"}
                variants={itemVariants}
                className="w-full"
              >
                <span className="block text-[clamp(50px,9vw,120px)] font-extrabold leading-tight text-white/100 bg-clip-text">
                  {w}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>

      <noscript>
        <div className="min-h-screen w-full flex items-center justify-center bg-green-400">
          <h1 className="text-6xl font-extrabold text-green-900">Welcome {name}</h1>
        </div>
      </noscript>
    </BackgroundGradientAnimation>
  );
}



export default function WelcomePage() {

  return(
    <Suspense>
    <WelcomePageComponent />
  </Suspense>
  )
  
}




// "use client";

// import React, { useEffect, useMemo, useState } from "react";
// import { motion } from "framer-motion";
// import { BackgroundGradientAnimation } from "@/components/ui/background-gradient-animation"; // adjust import if your package name differs
// import { redirect } from "next/navigation"

// // pages/welcome.jsx
// // Splash welcome page using Aceternity-style BackgroundGradientAnimation
// // - Animated gradient background (green / orange / yellow)
// // - Centered text: "Welcome [name]" (name read from ?name= query param)
// // - Each word fades in sequentially; the next word starts exactly 2s after the previous word has fully appeared
// // - This is a client component ("use client") — Framer Motion runs on the client
// // - Redirects to "/" after 10 seconds

// export default function WelcomePage() {
//   const [name, setName] = useState("Guest");
//   const params = new URLSearchParams(window.location.search);
  
//   // grab name from query string on client
//   useEffect(() => {
//     try {
      
//       console.log(params.get("name"))
//       console.log(params.get("origin"))

//       if (params.get("name")) {
//         const q = params.get("name");
//         if (q && q.trim().length > 0) setName(q.trim());
//       };

//     }
      
//      catch (e) {
//       // ignore in non-browser env
//     }
//   }, []);

//   const words = useMemo(() => ["Welcome,", name], [name]);

//   // Timing config (seconds)
//   const fadeDuration = 0.8; // how long the fade-in animation lasts
//   const gapAfterFullyVisible = 0.8; // how long to wait AFTER a word is fully visible before showing the next
//   const totalGapMs = (fadeDuration + gapAfterFullyVisible) * 1000; // ms between starts (used by timers)

//   // visibleCount controls how many words have been "released" to animate -> 1 means show words[0], etc.
//   const [visibleCount, setVisibleCount] = useState(0);

//   // Reveal loop: immediately reveal first word, then schedule next reveals
//   useEffect(() => {
//     let mounted = true;
//     let timer = null;
//     let idx = 0; // number of revealed words

//     const revealNext = () => {
//       if (!mounted) return;
//       idx += 1; // reveal next (1-based)
//       setVisibleCount(idx);
//       if (idx < words.length) {
//         timer = setTimeout(revealNext, totalGapMs);
//       }
//     };

//     // Start the chain: reveal first word immediately (so it fades in now),
//     // subsequent reveals occur after totalGapMs each.
//     revealNext();

//     return () => {
//       mounted = false;
//       if (timer) clearTimeout(timer);
//     };
//     // we intentionally depend on words and totalGapMs
//   }, [words, totalGapMs]);

//   // Redirect after 10s (10000 ms)
//   useEffect(() => {
//     const REDIRECT_AFTER_MS = 7000;
//     const t = setTimeout(() => {

//       console.log(params.get("origin"), "<------ boolean that may be lyin")
//       if (params.get("origin")) {
        
//         redirect(`/admin/${params.get("redirect")}`);
//       } else {
//         redirect("/")
//       }
      
//     }, REDIRECT_AFTER_MS);
//     return () => clearTimeout(t);
//   }, []);

//   // framer-motion variants for each word (we control start via visibleCount)
//   const itemVariants = {
//     hidden: { opacity: 0, y: 12 },
//     show: {
//       opacity: 1,
//       y: 0,
//       transition: { duration: fadeDuration, ease: [0.22, 1, 0.36, 1] },
//     },
//   };

//   // Aceternity props: choose green / orange / yellow palette
//   const aceternityProps = {
//     gradientBackgroundStart: "rgb(34,197,94)", // green
//     gradientBackgroundEnd: "rgb(245,158,11)", // orange
//     firstColor: "34, 197, 94", // green
//     secondColor: "245, 158, 11", // orange
//     size: "120%",
//     blendingValue: "hard-light",
//     interactive: true,
//     containerClassName: "min-h-screen",
//   };

//   return (
//     <BackgroundGradientAnimation {...aceternityProps}>
//       <div className="min-h-screen w-full flex items-center justify-center">
//         <div className="relative z-50 flex flex-col items-center justify-center text-center px-6 pointer-events-none">
//           {words.map((w, i) => {
//             const isVisible = i < visibleCount;
//             return (
//               <motion.div
//                 key={`${w}-${i}`}
//                 initial="hidden"
//                 animate={isVisible ? "show" : "hidden"}
//                 variants={itemVariants}
//                 className="w-full"
//               >
//                 <span className="block text-[clamp(50px,9vw,120px)] font-extrabold leading-tight text-white/100 bg-clip-text">
//                   {w}
//                 </span>
//               </motion.div>
//             );
//           })}
//         </div>
//       </div>

//       <noscript>
//         <div className="min-h-screen w-full flex items-center justify-center bg-green-400">
//           <h1 className="text-6xl font-extrabold text-green-900">Welcome {name}</h1>
//         </div>
//       </noscript>
//     </BackgroundGradientAnimation>
//   );
// }
