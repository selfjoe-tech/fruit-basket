
"use client";

import { ProductCard } from "./smaller components/ProductCard";
import { inter, openSans } from "@/app/lib/fonts";
import { motion } from "framer-motion";
import { FiChevronRight } from 'react-icons/fi';
import { Category } from "./Category"
import Link from "next/link";


export const ShopProductSection = () => {
  const products = [
    { name: "Fresh oranges", price: 3.99, weight: "1kg", image: "/products/oranges.jpg" },
    { name: "Organic apples", price: 4.5, weight: "1kg", image: "/products/apples.avif" },
    { name: "Blue Berries", price: 5.99, weight: "500g", image: "/products/blueberries.jpg" },
    { name: "Bananas", price: 2.99, weight: "1kg", image: "/products/bananas.jpg" },
    { name: "Avocados", price: 6.99, weight: "1kg", image: "/products/avocado.jpg" },
    { name: "Tomatoes", price: 3.5, weight: "1kg", image: "/products/tomatoes.avif" },
  ];

  const categories = [
    "Frozen food",
    "Vegetables",
    "Snacks",
    "Chicken",
    "Meat & Ball",
    "Dairy & Milk",
    "Chocolate",
    "Fruits",
]

   return (
    <section className="py-12 px-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h2 className={`text-3xl font-bold text-gray-900 ${inter.className}`}>Our specials this week</h2>
        <p className={`text-gray-600 mt-1 ${openSans.className}`}>Discover our wide range of fresh, organic fruits and vegetables</p>
      </div>

      <Category
        categories={categories}
        initial="Vegetables"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product, idx) => (
          <ProductCard key={idx} product={product} />
        ))}
      </div>

      {/* Centered button below the grid */}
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

