import { cn } from "@/lib/utils";

// Wide translucent ribbons sweeping from the bottom centre to the top right, each with a thin light edge, plus a few
// fine lines. Anchored bottom right (`xMaxYMax slice`) so they always reach the right and bottom edges of the card.
const RIBBONS = [
  {
    d: "M120 980 C 360 760, 560 640, 780 560 S 1060 420, 1260 300",
    w: 92,
    grad: "rib-a",
    o: 0.5,
  },
  {
    d: "M260 1000 C 480 820, 660 720, 860 650 S 1120 540, 1280 460",
    w: 64,
    grad: "rib-b",
    o: 0.55,
  },
  {
    d: "M40 900 C 300 640, 520 500, 740 420 S 1040 260, 1260 120",
    w: 46,
    grad: "rib-c",
    o: 0.42,
  },
  {
    d: "M420 1020 C 620 880, 780 800, 960 740 S 1180 660, 1290 620",
    w: 120,
    grad: "rib-a",
    o: 0.32,
  },
  {
    d: "M-40 820 C 240 560, 460 400, 700 300 S 1000 140, 1240 -20",
    w: 30,
    grad: "rib-b",
    o: 0.35,
  },
];
const LINES = [
  "M0 940 C 300 700, 540 560, 760 480 S 1060 340, 1280 210",
  "M200 1010 C 440 840, 620 740, 820 670 S 1100 560, 1290 500",
  "M-20 860 C 260 600, 480 450, 720 360 S 1020 200, 1260 50",
];

/** Decorative hero ribbons, light to deep teal on the mid-teal hero; slow drift, static for reduced motion. */
export function HeroRibbons({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1280 1000"
      preserveAspectRatio="xMaxYMax slice"
      fill="none"
      className={cn("pointer-events-none", className)}
    >
      <defs>
        <linearGradient id="rib-a" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#E6F7F5" />
          <stop offset="0.55" stopColor="#5FB3A9" />
          <stop offset="1" stopColor="#0F766E" />
        </linearGradient>
        <linearGradient id="rib-b" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#F4FAF9" />
          <stop offset="1" stopColor="#2A9D8F" />
        </linearGradient>
        <linearGradient id="rib-c" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#CFEDE8" />
          <stop offset="1" stopColor="#7CC4BB" />
        </linearGradient>
      </defs>
      <g className="origin-bottom-right [transform-box:fill-box] motion-safe:animate-ribbon-drift">
        {RIBBONS.map((r) => (
          <g key={r.d}>
            <path
              d={r.d}
              stroke={`url(#${r.grad})`}
              strokeWidth={r.w}
              strokeLinecap="round"
              opacity={r.o + 0.1}
            />
            {/* light edge along the top of the ribbon */}
            <path
              d={r.d}
              transform={`translate(0 ${-r.w / 2 + 1})`}
              stroke="#FFFFFF"
              strokeWidth={1.5}
              opacity={0.7}
            />
          </g>
        ))}
      </g>
      <g
        className="origin-bottom-right [transform-box:fill-box] motion-safe:animate-ribbon-drift"
        style={{ ["--drift-duration" as string]: "34s" }}
      >
        {LINES.map((d) => (
          <path
            key={d}
            d={d}
            stroke="#0B2D4D"
            strokeWidth={1.25}
            opacity={0.18}
          />
        ))}
      </g>
    </svg>
  );
}
