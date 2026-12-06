/** Isometric shield in front of a server stack with a padlock, blue line art with dot fill. */
export function SecurityArt({ className }: { className?: string }) {
  const S = { stroke: "#0F766E", strokeWidth: 1.5, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 360 230" className={className} aria-hidden>
      <defs>
        <pattern id="sdots" width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="1.2" cy="1.2" r=".9" fill="#0F766E" opacity=".4" />
        </pattern>
      </defs>
      <ellipse cx="185" cy="200" rx="150" ry="20" fill="url(#sdots)" />
      {[0, 1, 2, 3].map((k) => {
        const y = 150 - k * 30;
        return (
          <g key={k} data-rack>
            <path d={`M170 ${y} l70 -34 l70 34 l-70 34z`} fill="#fff" {...S} />
            <path d={`M170 ${y} v24 l70 34 v-24z`} fill="url(#sdots)" {...S} />
            <path d={`M240 ${y + 34} l70 -34 v24 l-70 34z`} fill="#EAF6F4" {...S} />
            <circle cx={292} cy={y + 18} r="3" fill="none" {...S} />
            <path d={`M252 ${y + 44} l26 -13`} stroke="#0F766E" strokeWidth="1" />
          </g>
        );
      })}
      <g data-shield>
        <path d="M110 40 l60 22 v60 c0 40 -30 64 -60 78 c-30 -14 -60 -38 -60 -78 v-60z" fill="#fff" {...S} strokeWidth={2} />
        <path d="M110 54 l46 17 v50 c0 31 -23 50 -46 61 c-23 -11 -46 -30 -46 -61 v-50z" fill="url(#sdots)" {...S} />
        <path d="M88 118 l16 16 l30 -34" fill="none" stroke="#0F766E" strokeWidth="5" strokeLinecap="square" />
      </g>
      <g>
        <rect x="262" y="160" width="34" height="28" fill="#FCE9E1" {...S} stroke="#C4553D" strokeWidth={2} />
        <path d="M268 160 v-9 a11 11 0 0 1 22 0 v9" fill="none" {...S} stroke="#C4553D" strokeWidth={2} />
        <circle cx="279" cy="172" r="3.5" fill="#C4553D" />
        <path d="M279 175 v6" {...S} strokeWidth={2.5} />
      </g>
    </svg>
  );
}
