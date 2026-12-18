// Idle sign-out: 30 minutes without input, with a warning for the last one. The API has the same rule for a browser that
// was closed or asleep meanwhile (api domain/auth/policy.ts, IDLE_LIMIT_MS).
export const IDLE_MS = 30 * 60_000;
export const WARN_MS = 60_000;
/** How often activity is reported to the API. */
export const PING_MS = 5 * 60_000;

/** Seconds left to show in the warning, null while there's no need for one, 0 once the time is up. */
export function secondsLeft(last: number, now: number): number | null {
  const left = last + IDLE_MS - now;
  return left > WARN_MS ? null : Math.max(0, Math.ceil(left / 1000));
}
