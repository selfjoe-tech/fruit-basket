"use client";

import React from "react";
import { ProductCard } from "./ProductCard";
import { inter, openSans } from "@/app/lib/fonts";


export const Suggestions = () => {
  const products = [
    { name: "Fresh oranges", price: 3.99, weight: "1kg", image: "/products/oranges.jpg" },
    { name: "Organic apples", price: 4.5, weight: "1kg", image: "/products/apples.avif" },
    { name: "Blue Berries", price: 5.99, weight: "500g", image: "/products/blueberries.jpg" },
    { name: "Bananas", price: 2.99, weight: "1kg", image: "/products/bananas.jpg" },
    { name: "Avocados", price: 6.99, weight: "1kg", image: "/products/avocado.jpg" },
    { name: "Tomatoes", price: 3.5, weight: "1kg", image: "/products/tomatoes.avif" },
  ];

  return (
    <section className="py-12 w-full mx-auto">
      <div className="mb-8">
        <h2 className={`text-3xl font-bold text-gray-900 ${inter.className}`}>Suggestions</h2>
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
      
    </section>
  );
};

export default Suggestions;
