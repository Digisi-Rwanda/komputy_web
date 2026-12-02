/**
 * SVG path through `values`, scaled into a w x h box (y grows downward). `pad` widens the value range by that share
 * of the span on both sides, so small changes don't look like cliffs.
 */
export function linePath(values: number[], w: number, h: number, pad = 0) {
  const span = Math.max(...values) - Math.min(...values) || 1;
  const min = Math.min(...values) - span * pad;
  const range = span * (1 + 2 * pad);
  return values
    .map((v, i) => `${i ? "L" : "M"}${((i / (values.length - 1)) * w).toFixed(1)} ${(h - ((v - min) / range) * h).toFixed(1)}`)
    .join(" ");
}
