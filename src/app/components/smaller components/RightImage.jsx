import Image from "next/image";

export const RightImage = ({ imageSrc}) => (
  <div className="relative w-full h-96 md:h-auto md:min-h-screen flex items-center justify-center">
    {imageSrc ? (
      <Image src={imageSrc} alt={"an image of a half sunflower"} 
        className="object-cover w-full h-full" 
        height={600} width={398} />
    ) : (
      <div className="w-5/6 h-5/6 rounded-lg bg-yellow-200 border border-yellow-300 flex items-center justify-center">
        <svg width="96" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
          <rect x="3" y="5" width="18" height="14" rx="2" stroke="#D69E2E" strokeWidth="1.5" fill="#FFF7C2"/>
          <path d="M7 14l3-4 5 6 3-4" stroke="#D69E2E" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
    )}
  </div>
);