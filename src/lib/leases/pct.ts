/** "9.5" (percent, as typed) → "0.095" (ratio) by shifting the decimal point as text, no float maths. */
export function pctToRatio(s: string) {
  const [i, f = ""] = s.trim().split(".");
  const p = (i || "0").padStart(3, "0");
  return `${p.slice(0, -2).replace(/^0+(?=\d)/, "")}.${p.slice(-2)}${f}`;
}
