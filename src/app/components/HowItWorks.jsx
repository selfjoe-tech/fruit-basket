import React from "react";
import { CTASection } from "./smaller components/CTAsection";
import { FeaturesSection } from "./smaller components/FeaturesSection";
import { inter, openSans } from "@/app/lib/fonts";


export default function HowItWorks() {
  return (
    <div className="min-h-screen bg-emerald-50 text-gray-900">
      <div className="max-w-6xl mx-auto px-6 py-16 text-center bg-emerald-50">
      <h1 
        className={`${inter.className} text-4xl sm:text-5xl md:text-6xl font-extrabold text-gray-900 leading-tight`}
        style={{ WebkitFontSmoothing: "antialiased", fontSize: 60, fontWeight: 600  }}    
    >
        How The Fruit Basket
        <br />
        <span className="block">Works</span>
      </h1>
      <p className="mt-6 max-w-2xl mx-auto text-sm sm:text-base text-gray-600">
        We carefully source, select, and deliver the freshest produce to ensure you receive
        only the best organic fruits and vegetables.
      </p>
    </div>

      <main>
        <FeaturesSection />
        <CTASection />
      </main>

    </div>
  );
}
