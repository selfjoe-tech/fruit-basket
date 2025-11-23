"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { FiChevronRight } from "react-icons/fi";
export const CTASection = () => (
  <div className="max-w-6xl mx-auto px-6 pb-12 text-center">
    <div className="inline-flex items-center justify-center space-x-4">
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
);
