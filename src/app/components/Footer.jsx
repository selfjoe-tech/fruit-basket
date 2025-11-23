import {  FooterColumn } from "./smaller components/FooterColumn"
import { FooterSocialIcons } from "./smaller components/FooterSocialIcons"
import { NewsletterForm } from "./smaller components/NewsletterForm"
import Image from "next/image";

export default function Footer() {

const shopLinks = [
'Fruits',
'Vegetables',
'Bundles',
'Specials',
'Delivery',
].map((l) => ({ label: l }));


const aboutLinks = [
'Our story',
'Farmers',
'Sustainability',
'Careers',
'Support',
].map((l) => ({ label: l }));


const contactLinks = [
'Help center',
'Returns',
'Shipping',
'Subscribe',
].map((l) => ({ label: l }));


return (
<footer className="bg-black text-gray-100">
<div className="max-w-7xl mx-auto px-6 py-12">
<div className="grid grid-cols-1 md:grid-cols-6 gap-8">
{/* Logo column */}
<div className="md:col-span-1 flex items-start">
    <div className="w-30 h-10 rounded-xl flex items-center justify-center text-yellow-400 text-lg drop-shadow-lg">
        <Image src="/The fruit basket logo.png" height={386} width={386} alt="The fruit basket logo"/>
    </div>

</div>


{/* Shop */}
<div className="md:col-span-1">
<FooterColumn heading="Shop" links={shopLinks} />
</div>


{/* About */}
<div className="md:col-span-1">
<FooterColumn heading="About" links={aboutLinks} />
</div>


{/* Contact */}
<div className="md:col-span-1">
<FooterColumn heading="Contact" links={contactLinks} />
</div>


{/* Subscribe / Newsletter */}
<div className="md:col-span-2">
<NewsletterForm />
<div className="mt-6">
<FooterSocialIcons />
</div>
</div>
</div>


<hr className="border-gray-800 my-8" />


<div className="flex flex-col md:flex-row items-center justify-between text-sm text-gray-400 gap-4">
<div className="flex items-center gap-6">
<a href="#" className="hover:underline">Terms of service</a>
<a href="#" className="hover:underline">Cookies settings</a>
<a href="#" className="hover:underline">Terms of Service</a>
<a href="#" className="hover:underline">Cookies Settings</a>
</div>


<div className="flex items-center gap-4">
<span>© {new Date().getFullYear()} The Fruit Basket</span>
</div>
</div>
</div>
</footer>
);
}