
import PremiumCarousel from '@/app/components/HeroCarousel'
import { MainShop } from "@/app/components/MainShop"
import { Suspense } from 'react'

export default function Shop() {
    
return (
    <main>
        <PremiumCarousel />

        <Suspense>
          <MainShop />
        </Suspense>
        
    </main>
  )
}