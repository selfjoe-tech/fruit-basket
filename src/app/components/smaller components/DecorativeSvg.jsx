"use client";
export function DecorativeSvg({ color = "#ffffff", className = "" }) {
  return (
    <svg viewBox="0 0 800 600" fill="none" className={className} style={{ color }}>
      <path
        d="M50 300 C150 120, 350 120, 450 300 C550 480, 750 480, 850 300"
        stroke="currentColor"
        strokeWidth="18"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.08"
      />
      <path
        d="M120 380 C190 320, 280 320, 360 380"
        stroke="currentColor"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.06"
        transform="translate(40 -40) rotate(-6 200 200)"
      />
    </svg>
  );
}