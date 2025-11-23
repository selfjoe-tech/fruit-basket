// components/HeroVideoBanner.jsx
"use client";

import React from "react";
import { motion } from "framer-motion";
import Header from "./Header";
import { inter, openSans } from "@/app/lib/fonts";
import { FiChevronRight } from 'react-icons/fi';
import Image from "next/image";
import { LayoutTextFlip } from "@/components/ui/layout-text-flip";
import Link from "next/link";




export default function HeroVideoBanner() {

  const mp4 = "/540P_The_red_apple_viol.mp4";

  return (
    <section className="relative w-full h-screen overflow-hidden">
      {/* Header (should be fixed and above this section) */}

      {/* Poster fallback for immediate paint on small screens */}
      

      {/* Video background (hidden on very small screens to save data) */}
      <video
        className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
      >
        <source src={mp4} type="video/mp4" />
      </video>

      {/* Overlay for contrast (below content but above video) */}
      {/* <div className="absolute inset-0 z-10 bg-gradient-to-r from-[rgba(4,78,60,0.6)] via-[rgba(6,95,70,0.25)] to-[rgba(0,0,0,0.12)] pointer-events-none" /> */}

      {/* Centered content */}
      <div className="relative z-20 w-full h-full flex items-center justify-center">
        <div className="px-6 sm:px-8 md:px-12 text-center max-w-[92%]">
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-sm sm:text-base text-yellow-200/90 tracking-wide"
          >
          </motion.p>

          {/* Title: single-line, responsive size with clamp, no wrapping */}
          <motion.h1
              initial={{ opacity: 0, y: 16, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.9, ease: "easeOut" }}
              className={`${inter.className} mt-3 font-extrabold text-white leading-tight drop-shadow-2xl 
                          text-[clamp(36px,8vw,88px)] whitespace-normal break-normal`}
              style={{ WebkitFontSmoothing: "antialiased", fontWeight: 600 }}
            >
            <Image src={"/The Fruit basket Logo Banner.png"} 
              height={325} 
              width={325} 
              alt={"The Fruit basket Logo Banner"}
              className="block mx-auto"
            />
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.6 }}
            className="mt-6 flex justify-center"
          >
          
            <div>
              <motion.div className="relative mx-4 my-4 flex flex-col items-center justify-center gap-4 text-center sm:mx-0 sm:mb-0 sm:flex-row">
                <LayoutTextFlip
                  text="We are "
                  words={["Premiuim", "Fresh", "Local" ]}
                />
              </motion.div>
              <p className="mt-4 text-center text-base text-neutral-600 text-white">
                Handpicked fruits & vegetables selected for taste and quality.
                life.
              </p>
            </div>
          </motion.div>

          

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.6 }}
            className="mt-6 flex justify-center"
          >
            <Link
              href="/shop"
              aria-label="Shop now"
              className="flex items-center justify-center gap-2 bg-black hover:bg-yellow-500 text-white font-semibold px-6 py-3 rounded-full shadow-lg transition-transform transform hover:-translate-y-1"
            >
              <span>Shop now</span>
              <FiChevronRight aria-hidden="true" />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
