import { FeatureCard } from "./FeatureCard";

export const FeaturesSection = () => {
  const features = [
    {
      title: "Local Sourcing",
      description: "We partner with local farmers to bring you the freshest seasonal produce.",
    },
    {
      title: "Careful Selection",
      description: "Each item is hand-picked to meet our strict quality standards.",
    },
    {
      title: "Convenient Delivery",
      description: "Enjoy doorstep delivery of premium organic produce across Johannesburg.",
    },
  ];

  return (
    <section className="max-w-6xl mx-auto px-6 py-12">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {features.map((f) => (
          <FeatureCard key={f.title} title={f.title} description={f.description} />
        ))}
      </div>
    </section>
  );
};