import { cn } from "@/lib/cn";

/** Isometric line-art: data sheets → Σ engine → signed report. `active` highlights one stage (0-2). */
export function PipelineArt({ active, className }: { active: number; className?: string }) {
  const stage = (i: number) => cn("transition-opacity duration-500", active >= i ? "opacity-100" : "opacity-25");
  const S = { stroke: "#0F766E", strokeWidth: 1.5, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 460 260" className={className} aria-hidden>
      <defs>
        <pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="1" fill="#0F766E" opacity=".35" />
        </pattern>
      </defs>
      {/* ground stipple */}
      <ellipse cx="230" cy="215" rx="200" ry="26" fill="url(#dots)" />
      {/* stage 1: stacked sheets */}
      <g className={stage(0)}>
        {[0, 1, 2].map((k) => (
          <g key={k} transform={`translate(${k * 14} ${-k * 8})`}>
            <path d="M20 120 l70 -36 l40 22 l-70 36z" fill="#fff" {...S} />
            <path d="M20 120 v44 l40 22 v-44" fill="url(#dots)" {...S} />
            <path d="M60 142 l70 -36 v44 l-70 36" fill="#EAF6F4" {...S} />
            {[0, 1, 2, 3].map((r) => (
              <path key={r} d={`M66 ${152 + r * 8} l58 -30`} stroke="#0F766E" strokeWidth="1" opacity=".6" />
            ))}
          </g>
        ))}
      </g>
      <g className={stage(1)}>
        <path d="M168 132 h24" fill="none" {...S} strokeWidth={2.5} />
        <path d="M188 126 l8 6 l-8 6z" fill="#0F766E" />
      </g>
      {/* stage 2: Σ cube */}
      <g className={stage(1)}>
        <path d="M210 100 l40 -22 l40 22 l-40 22z" fill="#fff" {...S} />
        <path d="M210 100 v52 l40 22 v-52z" fill="url(#dots)" {...S} />
        <path d="M250 122 l40 -22 v52 l-40 22z" fill="#EAF6F4" {...S} />
        <text x="222" y="150" fontSize="26" fill="#0F766E" fontFamily="serif">Σ</text>
        <text x="260" y="150" fontSize="26" fill="#0F766E" fontFamily="serif">Σ</text>
      </g>
      <g className={stage(2)}>
        <path d="M300 132 h24" fill="none" {...S} strokeWidth={2.5} />
        <path d="M320 126 l8 6 l-8 6z" fill="#0F766E" />
      </g>
      {/* stage 3: signed report with lock */}
      <g className={stage(2)}>
        <path d="M340 60 l70 30 v120 l-70 -30z" fill="#fff" {...S} />
        <path d="M398 85 v18 l12 5" fill="none" {...S} />
        {[0, 1, 2, 3, 4].map((r) => (
          <path key={r} d={`M352 ${92 + r * 14} l46 ${20}`} stroke="#0F766E" strokeWidth="1.2" opacity=".7" />
        ))}
        <circle cx="388" cy="176" r="11" fill="#fff" {...S} />
        <path d="M383 176 l4 4 l7 -8" fill="none" {...S} />
        <rect x="402" y="190" width="24" height="20" fill="#fff" {...S} />
        <path d="M406 190 v-6 a8 8 0 0 1 16 0 v6" fill="none" {...S} />
        <circle cx="414" cy="199" r="2.5" fill="#0F766E" />
      </g>
    </svg>
  );
}
