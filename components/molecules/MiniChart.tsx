/** Decorative smooth line chart (2.5px strokes), pure SVG. */
export function MiniChart({ series, className, dots }: { series: number[][]; className?: string; dots?: boolean }) {
  const W = 300, H = 110;
  const all = series.flat(), min = Math.min(...all), max = Math.max(...all);
  const pts = (s: number[]) => s.map((v, i) => [(i / (s.length - 1)) * W, H - 8 - ((v - min) / (max - min || 1)) * (H - 16)] as const);
  const path = (p: readonly (readonly [number, number])[]) =>
    p.reduce((d, [x, y], i, a) => {
      if (!i) return `M${x},${y}`;
      const [px, py] = a[i - 1], cx = (px + x) / 2;
      return `${d} C${cx},${py} ${cx},${y} ${x},${y}`;
    }, "");
  const tones = ["#0F766E", "#14B8A6", "#BFE3DD"];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} preserveAspectRatio="none" aria-hidden>
      {[0.25, 0.5, 0.75].map((g) => (
        <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} stroke="#DCE6E4" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      ))}
      {series.map((s, i) => (
        <g key={i}>
          <path d={path(pts(s))} fill="none" stroke={tones[i]} strokeWidth="2.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" data-draw />
          {dots && i === 0 && pts(s).map(([x, y], j) => <circle key={j} cx={x} cy={y} r="2.6" fill="#0F766E" />)}
        </g>
      ))}
    </svg>
  );
}
