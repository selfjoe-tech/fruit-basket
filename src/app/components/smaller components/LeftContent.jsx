import { CTAButtons } from "./CTAButtons";
import { inter, openSans } from "@/app/lib/fonts";



export const LeftContent = ({ eyebrow = 'Fresh', title, description, onPrimaryClick }) => (
  <div className="px-8 py-16 md:py-24 max-w-3xl lg:pr-12">
    {/* <p className="text-sm font-medium text-yellow-900">{eyebrow}</p> */}
    <h1 className={`${inter.className} mt-6 text-4xl sm:text-5xl md:text-6xl font-extrabold text-gray-900 leading-tight`}>
      {title}
    </h1>
    <p className="mt-6 text-base text-gray-700 max-w-xl">{description}</p>
    <CTAButtons onPrimaryClick={onPrimaryClick} />
  </div>
);