// Lease wizard date helper; every IFRS 16 figure comes from the backend engine.
export type Frequency = "annual" | "quarterly" | "monthly";

/** Whole months from commencement to end inclusive (1 Jan 2027 → 31 Dec 2029 = 36). */
export function termMonths(commencement: string, end: string) {
  const a = new Date(commencement + "T00:00:00Z"), b = new Date(end + "T00:00:00Z");
  return (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + (b.getUTCMonth() - a.getUTCMonth()) + 1;
}
