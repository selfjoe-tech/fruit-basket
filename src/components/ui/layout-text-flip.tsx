"use client";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";

export const LayoutTextFlip = ({
  text = "Build Amazing",
  words = ["Landing Pages", "Component Blocks", "Page Sections", "3D Shaders"],
  duration = 3000,
}: {
  text: string;
  words: string[];
  duration?: number;
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!Array.isArray(words) || words.length === 0) return undefined;
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % words.length);
    }, duration);

    return () => clearInterval(interval);
  }, [duration, words.length]);

  return (
    <>
      {/* static prefix - white text */}
      <motion.span
        layoutId="subtext"
        className="text-2xl font-bold tracking-tight drop-shadow-lg md:text-4xl text-white mr-3"
      >
        {text}
      </motion.span>

      {/* dynamic word container - semi-transparent + blur */}
      <motion.span
        layout
        role="status"
        aria-live="polite"
        className={cn(
          "relative inline-flex items-center overflow-hidden rounded-md",
          "bg-black/40 backdrop-blur-sm px-3 py-1 font-sans text-2xl font-bold tracking-tight text-white",
          "shadow-sm md:text-4xl"
        )}
      >
        <AnimatePresence mode="popLayout">
          <motion.span
            key={currentIndex}
            initial={{ y: -28, filter: "blur(6px)", opacity: 0 }}
            animate={{ y: 0, filter: "blur(0px)", opacity: 1 }}
            exit={{ y: 24, filter: "blur(6px)", opacity: 0 }}
            transition={{ duration: 0.45 }}
            className={cn("inline-block whitespace-nowrap")}
          >
            {words[currentIndex]}
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </>
  );
};
