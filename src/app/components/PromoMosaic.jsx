"use client";
import { PromoCard } from "./smaller components/PromoCard";
export default function PromoMosaic() {
  // The `spanSm` and `spanMd` values are used in the className string below.
  // We included explicit classes for Tailwind to detect them (e.g. sm:col-span-4 md:col-span-6).
  const cards = [
    {
      title: "Get up to 50% off Delivery",
      subtitle: "Fast and free — order now and get same-day delivery in selected areas.",
      theme: { bg: "bg-sky-700", accent: "#CFFAFE", textClass: "text-white", pillBg: "bg-sky-200/20" },
      // spans: sm:4/6, md:6/12
      smSpan: 4,
      mdSpan: 6,
      // overlap: negative translateX to push left
      overlap: { translateX: 0, translateY: 0, z: 10 },
    },
    {
      title: "You can enjoy a 5% discount",
      subtitle: "Use our health card to save on healthy choices every week.",
      theme: { bg: "bg-orange-700", accent: "#FEEBC8", textClass: "text-amber-50", pillBg: "bg-orange-200/20" },
      smSpan: 2,
      mdSpan: 3,
      overlap: { translateX: -12, translateY: 12, z: 20 },
    },
    {
      title: "Subscribe & Save",
      subtitle: "Auto-deliver weekly produce and save up to 15%.",
      theme: { bg: "bg-emerald-800", accent: "#D1FAE5", textClass: "text-white", pillBg: "bg-emerald-200/20" },
      smSpan: 4,
      mdSpan: 5,
      overlap: { translateX: 8, translateY: 0, z: 5 },
    },
    {
      title: "Weekend Flash Sale",
      subtitle: "Top picks from local farms at unbeatable prices this weekend only.",
      theme: { bg: "bg-violet-700", accent: "#EDE9FE", textClass: "text-white", pillBg: "bg-violet-200/20" },
      smSpan: 2,
      mdSpan: 4,
      overlap: { translateX: -8, translateY: -6, z: 15 },
    },
    {
      title: "Fresh picks for your family",
      subtitle: "Carefully selected seasonal fruits — delivered fresh to your door.",
      theme: { bg: "bg-rose-600", accent: "#FFE4E6", textClass: "text-rose-50", pillBg: "bg-rose-200/20" },
      smSpan: 4,
      mdSpan: 6,
      overlap: { translateX: 0, translateY: 6, z: 8 },
    },
    {
      title: "Free delivery on $30+",
      subtitle: "Spend a little more and enjoy free delivery across the city.",
      theme: { bg: "bg-yellow-500", accent: "#FFF7C2", textClass: "text-amber-900", pillBg: "bg-yellow-200/20" },
      smSpan: 2,
      mdSpan: 3,
      overlap: { translateX: -6, translateY: 0, z: 12 },
    },
  ];

  return (
    <section className="px-4 py-8 max-w-7xl mx-auto">
      <h2 className="text-xl font-bold mb-6">Promotions (Mosaic)</h2>

      {/* Grid: mobile-first. grid-cols-2 gives two narrow columns on small screens.
/// On md screens we use 12 columns to allow flexible spans */}
      <div className="grid grid-cols-2 sm:grid-cols-6 md:grid-cols-12 gap-4 auto-rows-min">
        {cards.map((c, i) => {
          // build class names for explicit spans (Tailwind must see explicit numbers)
          const spanClass = `col-span-2 sm:col-span-${c.smSpan} md:col-span-${c.mdSpan}`;

          // transform / overlap inline style (small offsets)
          const transformStyle = {
            transform: `translate(${c.overlap.translateX}px, ${c.overlap.translateY}px)`,
            zIndex: c.overlap.z,
          };

          return (
            <div key={i} className={`${spanClass} break-inside-avoid`} style={{ position: "relative" }}>
              <div style={transformStyle}>
                <PromoCard title={c.title} subtitle={c.subtitle} theme={c.theme} />
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-6 text-sm text-gray-500">This mosaic uses a flexible grid — cards span different columns and slightly overlap.</p>
    </section>
  );
}