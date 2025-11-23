"use client";
import { motion } from "framer-motion";
import { inter, openSans } from "@/app/lib/fonts";
import { getIconForTitle } from "@/app/lib/utilities";

export const FeatureCard = ({ title, description }) => (
  <article className="flex-1 px-4">
    <div className="rounded-xl bg-emerald-100 p-8 h-48 flex items-center justify-center shadow-sm">
      {/* Placeholder graphic - replace with <img> when you have assets */}
      <div className={`w-40 h-24 rounded-md bg-emerald-200 flex items-center justify-center`}
      >
        {getIconForTitle(title)}
      </div>
    </div>

    <h3 className={`${inter.className} mt-8 text-2xl font-serif font-bold text-gray-900 text-center`}>{title}</h3>
    <p className="mt-3 text-center text-sm text-gray-600">{description}</p>
  </article>
);