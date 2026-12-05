/** Line-art + halftone illustration for coming-soon pages (decorative). `rows` labels the bars on the right. */
export function ComingSoonArt({ rows }: { rows: [string, string, string] }) {
  const ticks = Array.from({ length: 13 }, (_, i) => Math.PI + (i * Math.PI) / 12);
  return (
    <svg viewBox="0 0 480 310" className="h-auto w-full text-blue" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.2">
      <defs>
        <pattern id="cs-dots" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.1" className="fill-blue-soft" stroke="none" />
        </pattern>
        <pattern id="cs-dots-fine" width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="2.5" cy="2.5" r="0.7" className="fill-blue-soft" stroke="none" />
        </pattern>
      </defs>
      {/* halftone terrain */}
      <path d="M0 310 L0 250 C90 220 150 270 250 240 S410 170 480 150 L480 310 Z" fill="url(#cs-dots-fine)" stroke="none" />
      <path d="M0 310 L0 285 C120 260 200 300 300 275 S430 220 480 215 L480 310 Z" fill="url(#cs-dots)" stroke="none" />
      <path d="M330 0 C380 40 420 30 480 20 L480 0 Z" fill="url(#cs-dots-fine)" stroke="none" />
      {/* gauge */}
      <g transform="translate(120 175)">
        <path d="M-90 0 A90 90 0 0 1 90 0" strokeDasharray="3 3" />
        <path d="M-70 0 A70 70 0 0 1 70 0" />
        {ticks.map((a) => (
          <line key={a} x1={Math.cos(a) * 72} y1={Math.sin(a) * 72} x2={Math.cos(a) * 88} y2={Math.sin(a) * 88} />
        ))}
        <path d="M-90 0 A90 90 0 0 1 -63.6 -63.6 L-49.5 -49.5 A70 70 0 0 0 -70 0 Z" fill="url(#cs-dots)" />
        <line x1="0" y1="0" x2="48" y2="-52" strokeWidth="2" />
        <circle cx="0" cy="0" r="7" className="fill-paper" />
      </g>
      {/* stacked files */}
      <g transform="translate(240 70)">
        {[16, 8, 0].map((o) => (
          <rect key={o} x={o} y={-o} width="86" height="112" className="fill-paper" />
        ))}
        <circle cx="26" cy="30" r="9" />
        <path d="M12 54 C14 42 38 42 40 54" />
        <line x1="50" y1="26" x2="74" y2="26" />
        <line x1="50" y1="36" x2="70" y2="36" />
        {[68, 78, 88].map((y) => (
          <line key={y} x1="12" y1={y} x2="74" y2={y} strokeDasharray="2 2" />
        ))}
      </g>
      {/* labelled bars */}
      <g transform="translate(360 60)" className="font-mono" fontSize="13">
        <rect x="-8" y="-12" width="112" height="108" className="fill-paper" stroke="none" />
        {rows.map((r, i) => (
          <g key={r} transform={`translate(0 ${i * 32})`}>
            <text x="0" y="12" className="fill-blue" stroke="none">{r}</text>
            <rect x="40" y="2" width="56" height="10" />
            <rect x="40" y="2" width={44 - i * 8} height="10" fill="url(#cs-dots)" />
          </g>
        ))}
      </g>
    </svg>
  );
}
