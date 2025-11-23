import { RightImage } from "./smaller components/RightImage";
import { LeftContent } from "./smaller components/LeftContent";
import { PageWrapper } from "./smaller components/PageWrapper"

export default function SplitHeroLanding({
  imageSrc = "/half_sunflower.png",
  eyebrow = 'Fresh',
  title = 'Experience the Best\nOrganic Produce',
  description = 'Our commitment to quality means you get the most delicious, nutritious fruits and vegetables available in Johannesburg.',
}) {
  return (
    <PageWrapper>
      <div className="flex flex-col-reverse md:flex-row min-h-screen">
        {/* Left column (text) */}
        <div className="md:w-1/2 w-full bg-yellow-50 flex items-start">
          <LeftContent eyebrow={eyebrow} title={title} description={description}/>
        </div>

        {/* Right column (image) */}
        <div className="md:w-1/2 w-full bg-yellow-300 flex items-center justify-center">
          <RightImage imageSrc={imageSrc} alt="Product or lifestyle image" />
        </div>
      </div>
    </PageWrapper>
  );
}
