import { DecorativeSvg } from "./DecorativeSvg";

export function PromoCard({ title, subtitle, theme = {}, styleOverride = {} }) {
  const {
    bg = "bg-emerald-700",
    accent = "#D1FAE5",
    textClass = "text-white",
    pillBg = "bg-emerald-200/20",
  } = theme;

  return (
    <article
      className={`relative overflow-hidden rounded-2xl p-6 sm:p-6 ${bg} ${textClass} shadow-md`}
      style={{ minHeight: 140, ...styleOverride }}
      aria-label={title}
    >
      {/* SVG decorative lines on right */}
      <div className="absolute inset-y-0 right-0 w-2/3 pointer-events-none">
        <DecorativeSvg color={accent} />
      </div>

      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${pillBg} ${textClass === "text-white" ? "text-white/95" : ""}`}>
        <span className="w-2 h-2 rounded-full" style={{ background: accent }} />
        <span>Promo</span>
      </div>

      <h3 className="mt-4 text-lg sm:text-xl font-extrabold leading-tight">{title}</h3>
      <p className="mt-2 text-sm opacity-95 max-w-md">{subtitle}</p>
    </article>
  );
}