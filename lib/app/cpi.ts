// Inflation (CPI) update across leases: what each lease's rent becomes. Mirrors the API's register/cpi.ts.
import type { CpiLease } from "./adapters/leases.ts";

/** The rent per payment in force on a date: the latest reset on or before it, else the base amount. */
export function rentOn(l: Pick<CpiLease, "steps" | "baseAmount">, on: string): string | null {
  const steps = l.steps.filter((s) => s.from <= on).sort((a, b) => a.from.localeCompare(b.from));
  return steps.length ? steps[steps.length - 1].amount : l.baseAmount;
}

const cents = (x: number) => (Math.round(x * 100 + Number.EPSILON) / 100).toFixed(2);

/** Index-linked rent: the base rent scaled by the new index over the base index. */
export function byIndex(baseRent: string, baseIndex: string, newIndex: string): string | null {
  const b = Number(baseRent), i0 = Number(baseIndex), i1 = Number(newIndex);
  return b > 0 && i0 > 0 && i1 > 0 ? cents((b * i1) / i0) : null;
}

/** Rent moved by a percentage from today's rent. */
export function byPct(rent: string | null, pct: string): string | null {
  const r = Number(rent), p = Number(pct);
  return rent && r > 0 && pct.trim() !== "" && Number.isFinite(p) && p > -100 ? cents(r * (1 + p / 100)) : null;
}

/** The suggested new rent: by the index value for that lease's index when we know its base, else by the percentage. */
export function proposed(l: CpiLease, on: string, index: Record<string, string>, pct: string): string | null {
  const v = l.indexName ? index[l.indexName]?.trim() : "";
  if (v && l.baseRent && l.indexBase) return byIndex(l.baseRent, l.indexBase, v);
  return byPct(rentOn(l, on), pct);
}

/** Change in percent between two rents, one decimal. */
export const change = (from: string | null, to: string | null) =>
  from && to && Number(from) > 0 ? `${((Number(to) / Number(from) - 1) * 100).toFixed(1)}%` : "";
