import HeroBanner from '../components/HeroBanner'
import Footer from '../components/Footer'
import HowItWorks from "../components/HowItWorks"
import TheBestSection from "../components/TheBestSection"
import { ProductSection } from "../components/ProductSection"
import  ContactSection  from "../components/ContactUs"
import PromoMasaic from "../components/PromoMosaic"


export default function Home() {
return (
    <main>
      <HeroBanner />
      <ProductSection />
      <HowItWorks />
      <TheBestSection />
      <ContactSection />
    </main>
  )
}