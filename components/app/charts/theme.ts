import { scaleLinear } from "d3-scale";

export const C = {
  s1: "#22A06B",
  s2: "#D9A21B",
  s3: "#D14343",
  off: "#8A9AA6",
  blue: "#0F766E",
  blueSoft: "#14B8A6",
  bluePale: "#D5F0EC",
  wash: "#EAF6F4",
  ink: "#0B2D4D",
  navy: "#0B2D4D",
  line: "#DCE6E4",
  muted: "#8A9AA6",
  ghost: "#EEF3F3",
  ochre: "#B8922E",
  coral: "#E0705A",
} as const;

/** Non-stage series order: teal, light teal, navy, ochre, coral, slate. */
export const SERIES = [C.blue, C.blueSoft, C.navy, C.ochre, C.coral, C.muted] as const;

/** Stage 1, 2, 3, Offbooks in index order. */
export const STAGE_COLORS = [C.s1, C.s2, C.s3, C.off] as const;

/** White → blue shade for a 0..1 value (heatmap, gauge). */
export const shade = scaleLinear<string>().domain([0, 1]).range(["#FFFFFF", C.blue]).clamp(true);

const nf = (d: number) => new Intl.NumberFormat("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
/** All percentages are fractions: fmtPct(0.0231, 2) → "2.31%". */
export const fmtPct = (v: number, d = 1) => `${nf(d).format(v * 100)}%`;
export const fmtInt = (v: number) => nf(0).format(v);
export const fmtNum = (v: number, d = 2) => nf(d).format(v);
/** 12_846_210 → "12.85M", 1_960_000 → "1.96M", 950 → "950". */
export const fmtCompact = (v: number, d = 2) =>
  Math.abs(v) >= 1e9 ? `${nf(d).format(v / 1e9)}B` : Math.abs(v) >= 1e6 ? `${nf(d).format(v / 1e6)}M` : Math.abs(v) >= 1e3 ? `${nf(d).format(v / 1e3)}K` : nf(0).format(v);
export const fmtUSD = (v: number) => `USD ${fmtCompact(v)}`;
export const fmtSigned = (v: number, d = 2) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${nf(d).format(Math.abs(v))}`;
