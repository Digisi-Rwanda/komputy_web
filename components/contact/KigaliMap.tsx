"use client";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { gsap, useGSAP, REDUCED } from "@/lib/gsap";
import { contactInfo } from "@/lib/content/contact";

// shortcut: hand-drawn street sketch, not real geography; swap for a static map tile if exact streets matter.
const majors = ["M-20 470 C 120 420 240 380 330 320 S 520 170 640 120", "M80 -20 C 150 120 230 230 330 320 S 470 540 520 700", "M-20 210 L 260 250 L 330 320 L 640 380"];
const minors = [
  "M-20 90 L 300 140 L 640 40", "M-20 330 L 200 360 L 260 520 L 200 700", "M140 -20 L 120 200 L 60 470 L 40 700", "M420 -20 L 400 160 L 470 330 L 640 520",
  "M-20 600 L 260 520 L 470 560 L 640 650", "M200 360 L 330 320", "M400 160 L 560 250 L 640 230", "M260 520 L 330 320", "M470 560 L 560 420 L 640 400",
  "M60 470 L 260 520", "M300 140 L 330 320", "M120 200 L 260 250",
];
const blocks = [[30, 110, 70, 60], [170, 160, 80, 60], [350, 60, 50, 70], [460, 70, 120, 90], [30, 380, 90, 70], [280, 400, 70, 90], [480, 410, 70, 80], [90, 540, 120, 100], [320, 590, 120, 50], [540, 280, 80, 90], [180, 270, 60, 70], [400, 220, 50, 60], [520, 600, 90, 60]];
// fine residential grid: short tilted lanes filling the gaps between main roads
const lanes = Array.from({ length: 22 }, (_, i) => {
  const x = (i * 97) % 620, y = (i * 151) % 680;
  return i % 2 ? `M${x} ${y} l 90 ${-30 + (i % 5) * 12}` : `M${x} ${y} l ${-20 + (i % 4) * 10} 90`;
});

export function KigaliMap() {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`not ${REDUCED}`, () => {
        gsap.fromTo(".pulse", { scale: 0.4, autoAlpha: 0.7 }, { scale: 2.4, autoAlpha: 0, duration: 2, ease: "power1.out", repeat: -1, stagger: 1, transformOrigin: "50% 50%" });
      });
    },
    { scope: ref },
  );
  return (
    <div ref={ref} className="flex h-full flex-col">
      <div className="relative min-h-[320px] flex-1 overflow-hidden bg-wash">
        <svg viewBox="0 0 620 680" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" role="img" aria-label="Map of central Kigali showing Kigali Heights on KG 7 Ave">
          {blocks.map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} className="fill-line-blue/70" />)}
          {lanes.map((d) => <path key={d} d={d} fill="none" className="stroke-white/90" strokeWidth={3} />)}
          {minors.map((d) => <path key={d} d={d} fill="none" className="stroke-white" strokeWidth={6} />)}
          {majors.map((d) => <path key={d} d={d} fill="none" className="stroke-white" strokeWidth={16} />)}
          {majors.map((d) => <path key={d + "c"} d={d} fill="none" className="stroke-line-blue" strokeWidth={1} strokeDasharray="6 8" />)}
          <text x={470} y={175} className="fill-ink-2 font-mono text-[13px] uppercase" transform="rotate(-24 470 175)">KG 7 Ave</text>
          <text x={150} y={150} className="fill-ink-2 font-mono text-[13px] uppercase" transform="rotate(55 150 150)">KN 3 Rd</text>
          <g transform="translate(330 320)">
            <circle r={18} className="pulse fill-blue/30" />
            <circle r={18} className="pulse fill-blue/30" />
            <rect x={-8} y={-8} width={16} height={16} className="fill-blue stroke-white" strokeWidth={3} />
          </g>
        </svg>
        <p className="absolute top-[47%] left-[53%] -translate-x-1/2 -translate-y-[170%] border sm:left-[calc(53%+24px)] sm:translate-x-0 sm:-translate-y-1/2 border-line bg-paper px-3 py-2 text-[0.85rem] whitespace-nowrap">
          Komputy · Kigali Heights
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3 font-mono text-[0.7rem] uppercase">
        <span className="text-muted">15 min from Kigali International Airport</span>
        <a href={contactInfo.maps} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 text-blue hover:underline">
          Open in Maps <ArrowUpRight className="size-3.5" aria-hidden />
        </a>
      </div>
    </div>
  );
}
