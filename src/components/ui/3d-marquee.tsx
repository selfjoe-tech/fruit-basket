"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { BackgroundGradientAnimation } from "./background-gradient-animation"; // local component

type Props = {
  count?: number; // total tiles; default 30
  className?: string;
};

export default function ThreeDMarquee({ count = 30, className }: Props) {
  const prefersReducedMotion = useReducedMotion();

  const rows = 3;
  const total = Math.max(1, count);
  const cols = Math.ceil(total / rows);
  const blocks = Array.from({ length: total }, (_, i) => i);

  // helper: compute column index for item i when grid-auto-flow is 'column'
  const columnIndex = (i: number) => Math.floor(i / rows);

  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden", className)}
    >
      {/* Oversized container so rotated grid fills viewport */}
      <div
        className="relative"
        style={{
          width: "180vw",
          height: "180vh",
          left: "50%",
          top: "50%",
          transform: "translate(-50%,-50%)",
          perspective: "1200px",
          transformStyle: "preserve-3d",
        }}
      >
        {/* Rotated grid using CSS grid. gridAutoFlow: 'column' causes column-major placement */}
        <div
          style={{
            transform: "translate(-10%, -20%) rotateX(55deg) rotateZ(-45deg)",
            width: "100%",
            height: "100%",
            display: "grid",
            gridTemplateColumns: `repeat(${cols}, 1fr)`,
            gridTemplateRows: `repeat(${rows}, 1fr)`,
            gap: "0.25rem", // Tailwind gap-1
            gridAutoFlow: "column",
            alignItems: "stretch",
            justifyItems: "stretch",
          }}
        >
          {blocks.map((idx) => {
            const col = columnIndex(idx);
            // subtle vertical offset per column (parity)
            const yOffset = col % 2 === 0 ? 100 : -100;

            return (
              <motion.div
                key={`tile-${idx}`}
                // animate the tile vertically to simulate column movement; respect reduced motion
                animate={prefersReducedMotion ? {} : { y: yOffset }}
                transition={
                  prefersReducedMotion
                    ? {}
                    : {
                        duration: col % 2 === 0 ? 12 : 16,
                        repeat: Infinity,
                        repeatType: "reverse",
                      }
                }
                whileHover={prefersReducedMotion ? {} : { y: -8 }}
                className="h-full w-full overflow-hidden rounded-xl shadow-2xl ring ring-black/5"
                style={{ minWidth: 0, minHeight: 0 }} // ensure flex/grid doesn't overflow
              >
                {/* Fill the grid cell entirely with your BackgroundGradientAnimation */}
                <div className="h-full w-full">
                  <BackgroundGradientAnimation className="h-full w-full rounded-xl" />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
