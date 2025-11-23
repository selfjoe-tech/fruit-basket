"use client";

import React from "react";
import { ProductCard } from "./smaller components/ProductCard";
import { inter, openSans } from "@/app/lib/fonts";
import { motion } from "framer-motion";
import { FiChevronRight } from "react-icons/fi";
import Link from "next/link";

export const ProductSection = () => {
  const products = [
    { name: "Fresh oranges", price: 3.99, weight: "1kg", image: "/products/oranges.jpg", id: 1},
    { name: "Organic apples", price: 4.5, weight: "1kg", image: "/products/apples.avif", id: 2},
    { name: "Blue Berries", price: 5.99, weight: "500g", image: "/products/blueberries.jpg", id: 3},
    { name: "Bananas", price: 2.99, weight: "1kg", image: "/products/bananas.jpg", id: 4},
    { name: "Avocados", price: 6.99, weight: "1kg", image: "/products/avocado.jpg", id: 5},
    { name: "Tomatoes", price: 3.5, weight: "1kg", image: "/products/tomatoes.avif", id: 6},
  ];

  return (
    <section className="py-12 px-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h2 className={`text-3xl font-bold text-gray-900 ${inter.className}`}>Our specials this week</h2>
        <p className={`text-gray-600 mt-1 ${openSans.className}`}>
          Discover our wide range of fresh, organic fruits and vegetables
        </p>
      </div>

      {/* Masonry container using CSS columns.
          - mobile-first: 2 columns by default (columns-2)
          - md and up: 3 columns (md:columns-3)
          We set columnGap via inline style for precise spacing. */}
      <div
        className="columns-2 md:columns-3"
        style={{ columnGap: "1.5rem" }} // controls horizontal gap between columns
      >
        {products.map((product, idx) => (
          // Each item must avoid breaking inside columns and have bottom margin
          <div key={idx} className="mb-6 break-inside-avoid">
            {/* Ensure the card fills the available column width */}
            <div className="w-full">
              <ProductCard product={product} />
            </div>
          </div>
        ))}
      </div>

      {/* Centered CTA below the masonry */}
      <div className="mt-10 flex justify-center">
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
    </section>
  );
};

export default ProductSection;
