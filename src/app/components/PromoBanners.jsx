"use client"
import React from 'react'
import { motion } from 'framer-motion'


export default function PromoBanners(){
return (
<section className="px-4 mt-8">
<div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-4">
<motion.div initial={{ opacity:0, y:8 }} whileInView={{ opacity:1, y:0 }} className="rounded-2xl overflow-hidden">
<div className="h-36 bg-gradient-to-br from-yellow-300 to-yellow-400 card-premium p-6 flex items-center">
<div>
<h4 className="text-white text-xl font-extrabold">Fast Food recipes</h4>
<p className="text-white/90 mt-2 text-sm">Fresh, nourishing and always delicious. Try our fruity recipes.</p>
<a className="mt-3 inline-block glass px-3 py-2 rounded-full text-sm font-semibold">View Recipes</a>
</div>
</div>
</motion.div>


<motion.div initial={{ opacity:0, y:8 }} whileInView={{ opacity:1, y:0 }} className="rounded-2xl overflow-hidden">
<div className="h-36 bg-gradient-to-br from-slate-700 to-slate-600 card-premium p-6 flex items-center">
<div>
<h4 className="text-white text-xl font-extrabold">Our Drinks</h4>
<p className="text-white/90 mt-2 text-sm">Refreshing juices and smoothies crafted from seasonal fruits.</p>
<a className="mt-3 inline-block glass px-3 py-2 rounded-full text-sm font-semibold">See Our Range</a>
</div>
</div>
</motion.div>
</div>
</section>
)
}