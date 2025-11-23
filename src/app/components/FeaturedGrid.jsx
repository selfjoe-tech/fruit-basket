"use client"
import React from 'react'
import ProductCard from './ProductCard'


const sample = [
{ title: 'Heirloom Apples', desc: 'Crisp and juicy.', price: 'R34.99 / kg', image: '/apple.jpg' },
{ title: 'Vine Tomatoes', desc: 'Perfect for salads.', price: 'R29.99 / kg', image: '/tomato.jpg' },
{ title: 'Organic Bananas', desc: 'Sweet & creamy.', price: 'R24.99 / kg', image: '/banana.jpg' },
{ title: 'Mixed Greens', desc: 'Tender salad leaves.', price: 'R19.99 / pack', image: '/greens.jpg' },
]


export default function FeaturedGrid(){
return (
<section id="products" className="mt-8 px-4 pb-8">
<div className="max-w-5xl mx-auto">
<div className="flex items-center justify-between mb-4">
<h3 className="text-xl font-bold text-emerald-800">Featured Products</h3>
<div className="text-sm text-emerald-700/80">Organic · Seasonal</div>
</div>


<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
{sample.map(p => <ProductCard key={p.title} product={p} />)}
</div>
</div>
</section>
)
}