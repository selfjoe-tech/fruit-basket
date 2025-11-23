"use client"
import React from 'react'
import { motion } from 'framer-motion'


const categories = [
{title: 'Fruits & Veges', icon: '🍎'},
{title: 'Breakfast & Cereal', icon: '🥣'},
{title: 'Bread & Pastries', icon: '🥐'},
{title: 'Drinks', icon: '🍹'},
{title: 'Seeds & Nuts', icon: '🌰'},
]


export default function CategoryNav(){
return (
<section className="mt-6 px-4">
<div className="max-w-5xl mx-auto">
<motion.div initial={{ opacity:0, y:8 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} className="grid grid-cols-3 sm:grid-cols-5 gap-4">
{categories.map((c)=> (
<div key={c.title} className="card-premium p-3 flex flex-col items-center text-center">
<div className="w-12 h-12 rounded-lg bg-emerald-100 flex items-center justify-center text-xl">{c.icon}</div>
<span className="mt-2 text-sm font-semibold text-emerald-800">{c.title}</span>
</div>
))}
</motion.div>
</div>
</section>
)
}