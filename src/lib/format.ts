// Finance formatting rules: tabular, negatives in parentheses, currency code once in headers.
const num = (d: number) => new Intl.NumberFormat("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

/** 1240 -> "1,240.00"; -1240 -> "(1,240.00)" */
export function money(value: number, decimals = 2) {
  const s = num(decimals).format(Math.abs(value));
  return value < 0 ? `(${s})` : s;
}

/** 12846210.55 -> "12.85M" */
export function compact(value: number) {
  const a = Math.abs(value);
  const s = a >= 1e9 ? `${(a / 1e9).toFixed(2)}B` : a >= 1e6 ? `${(a / 1e6).toFixed(2)}M` : a >= 1e3 ? `${(a / 1e3).toFixed(1)}K` : a.toFixed(0);
  return value < 0 ? `(${s})` : s;
}

/** 0.0231 -> "2.31 %" (ratio in, percent out) */
export function percent(ratio: number, decimals = 2) {
  return `${num(decimals).format(ratio * 100)} %`;
}

/** PD shown to 4 decimals: 0.0213 -> "0.0213" */
export function pd(value: number) {
  return value.toFixed(4);
}

/** Signed delta: 0.042 -> "+4.2 %", -0.042 -> "(4.2 %)" (accounting style, no minus sign) */
export function delta(ratio: number, decimals = 1) {
  const s = `${num(decimals).format(Math.abs(ratio) * 100)} %`;
  return ratio < 0 ? `(${s})` : `+${s}`;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-11" -> "Nov 2026" (reporting and lease periods) */
export function month(period: string) {
  const [y, m] = period.split("-");
  return m ? `${MONTHS[Number(m) - 1]} ${y}` : period;
}

/** 1 -> "1 day", 3 -> "3 days" */
export const days = (n: number) => `${n} day${n === 1 ? "" : "s"}`;

/** "2026-09-30" -> "30 Sep 2026" (fixed names: en-GB renders "Sept") */
export function date(iso: string) {
  // Day precision: "2025-03-31", "2025-03-31T00:00:00" and "2025-03-31 00:00:00" all read as 31 Mar 2025.
  const d = /^\d{4}-\d{2}-\d{2}/.test(iso) ? new Date(iso.slice(0, 10) + "T00:00:00Z") : new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/** "9f2c4e…a71" style short hash */
export function shortHash(hash: string) {
  return hash.length > 10 ? `${hash.slice(0, 4)}…${hash.slice(-3)}` : hash;
}

/** 1536 → "1.5 KB" (binary units, one decimal from KB up). */
export function bytes(n: number) {
  if (!Number.isFinite(n) || n < 1024) return `${Math.max(0, Math.round(n || 0))} B`;
  const u = ["KB", "MB", "GB", "TB"];
  let i = -1, v = n;
  do { v /= 1024; i++; } while (v >= 1024 && i < u.length - 1);
  return `${v.toFixed(1)} ${u[i]}`;
}

// Decimal strings from the API ("-1240.5", "0.0231"): money is never parsed into a float for arithmetic.
const DEC = /^(-)?(\d+)(?:\.(\d+))?$/;

/** Round a decimal string half-up to `d` places using digits only. "1240.555" -> {neg:false,int:"1240",frac:"56"} */
function roundDec(str: string, d: number) {
  const m = DEC.exec(str.trim());
  if (!m) return null;
  const [, sign, i, f = ""] = m;
  let digits = (i + f.padEnd(d + 1, "0").slice(0, d + 1)).split("").map(Number);
  const up = digits.pop()! >= 5;
  for (let k = digits.length - 1; up && k >= 0; k--) { if (digits[k] === 9) digits[k] = 0; else { digits[k]++; break; } if (k === 0) digits = [1, ...digits]; }
  const s = digits.join("");
  const int = s.slice(0, s.length - d).replace(/^0+(?=\d)/, "") || "0", frac = s.slice(s.length - d);
  return { neg: !!sign && /[1-9]/.test(int + frac), int, frac };
}

/** "-1240.5" -> "(1,240.50)"; invalid input -> "" */
export function moneyFromDecimal(str: string | null | undefined, decimals = 2) {
  const r = str == null ? null : roundDec(str, decimals);
  if (!r) return "";
  const s = `${r.int.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}${decimals ? `.${r.frac}` : ""}`;
  return r.neg ? `(${s})` : s;
}

/** Ratio string "0.0231" -> "2.31 %" (shifts the decimal point as text, no float maths). */
export function percentFromDecimal(str: string | null | undefined, decimals = 2) {
  const m = str == null ? null : DEC.exec(str.trim());
  if (!m) return "";
  const [, sign = "", i, f = ""] = m;
  const fp = f.padEnd(2, "0");
  return `${moneyFromDecimal(`${sign}${i}${fp.slice(0, 2)}.${fp.slice(2) || "0"}`, decimals).replace(/^\((.*)\)$/, "-$1")} %`;
}

/** Display-only float (charts, bars). Never feed the result back into money. */
export const fromDecimal = (str: string | null | undefined) => (str == null || str === "" ? NaN : Number(str));

// Exact decimal add/subtract on strings (6 dp, BigInt): totals and deltas without float drift.
const units = (s: string | null | undefined) => {
  const m = s == null ? null : DEC.exec(s.trim());
  if (!m) return BigInt(0);
  const v = BigInt(m[2] + (m[3] ?? "").padEnd(6, "0").slice(0, 6));
  return m[1] ? -v : v;
};
const ofUnits = (v: bigint) => {
  const neg = v < BigInt(0), a = (neg ? -v : v).toString().padStart(7, "0");
  return `${neg ? "-" : ""}${a.slice(0, -6)}.${a.slice(-6)}`;
};
/** addDecimal("1.10", "2.205") -> "3.305000" */
export const addDecimal = (...xs: (string | null | undefined)[]) => ofUnits(xs.reduce((a, x) => a + units(x), BigInt(0)));
/** subDecimal("5", "7.5") -> "-2.500000" */
export const subDecimal = (a: string | null | undefined, b: string | null | undefined) => ofUnits(units(a) - units(b));
