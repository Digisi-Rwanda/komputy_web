import { useId } from "react";
import { cn } from "@/lib/cn";

const arc = (cx: number, cy: number, r0: number, r1: number, a0: number, a1: number) => {
  const p = (r: number, a: number) => `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy - r * Math.sin(a)).toFixed(2)}`;
  return `M${p(r1, a0)}A${r1} ${r1} 0 0 0 ${p(r1, a1)}L${p(r0, a1)}A${r0} ${r0} 0 0 1 ${p(r0, a0)}Z`;
};

/** Dotted blue product art (P03-b). Dots come from an SVG pattern clipped by each shape, so the output is deterministic. */
export function Halftone({ variant, className }: { variant: "bars" | "building" | "gauge" | "shield"; className?: string }) {
  const id = useId().replace(/:/g, "");
  const dots = `url(#d${id})`;
  const fade = `url(#f${id})`;
  let art: React.ReactNode;
  if (variant === "bars") {
    art = [28, 40, 54, 70, 88, 108, 130, 150].map((h, i) => <rect key={i} x={10 + i * 23} y={160 - h} width={16} height={h} fill={dots} />);
  } else if (variant === "building") {
    art = (
      <>
        <path d="M60 160V36l70-22v146z" fill={dots} />
        <path d="M130 160V14l50 18v128zM10 160V80h50v80z" fill={dots} opacity=".6" />
        {Array.from({ length: 28 }, (_, i) => <rect key={i} x={70 + (i % 4) * 14} y={44 + Math.floor(i / 4) * 16} width={8} height={9} fill="white" />)}
      </>
    );
  } else if (variant === "gauge") {
    const n = 16;
    art = (
      <>
        {Array.from({ length: n }, (_, i) => {
          const a0 = Math.PI - (i * Math.PI) / n, a1 = a0 - Math.PI / n + 0.05;
          return <path key={i} d={arc(100, 150, 70, 96, a0, a1)} fill={dots} opacity={0.35 + (0.65 * i) / n} />;
        })}
        <path d="M100 150 152 74" stroke="var(--color-blue)" strokeWidth="3" strokeLinecap="round" />
        <rect x="94" y="144" width="12" height="12" fill="var(--color-blue)" />
      </>
    );
  } else {
    art = (
      <>
        <path d="M100 6 168 30v52c0 40-30 64-68 76-38-12-68-36-68-76V30z" fill={dots} />
        <path d="M100 6 168 30v52c0 40-30 64-68 76-38-12-68-36-68-76V30z" fill="none" stroke="var(--color-blue-soft)" strokeDasharray="2 3" />
        <path d="m70 82 22 22 42-46" fill="none" stroke="var(--color-blue)" strokeWidth="7" strokeLinecap="square" />
      </>
    );
  }
  return (
    <svg viewBox="0 0 200 160" aria-hidden className={cn("h-auto w-full text-blue", className)}>
      <defs>
        <pattern id={`d${id}`} width="4.5" height="4.5" patternUnits="userSpaceOnUse">
          <circle cx="2.25" cy="2.25" r="1.25" fill="var(--color-blue-soft)" />
        </pattern>
        <linearGradient id={`g${id}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="white" stopOpacity=".35" />
          <stop offset="1" stopColor="white" />
        </linearGradient>
        <mask id={`f${id}`}><rect width="200" height="160" fill={`url(#g${id})`} /></mask>
      </defs>
      <g mask={fade}>{art}</g>
    </svg>
  );
}
