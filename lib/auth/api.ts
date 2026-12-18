import { apiFetch, ApiError, safeNext } from "@/lib/api";

/** Thin alias kept for the auth forms; envelope unwrapping and field errors live in lib/api.ts. */
export const call = apiFetch;
/** The same for a form that needs a session: an expired access cookie is refreshed first. */
export const callSignedIn = <T>(path: string, init: Parameters<typeof apiFetch>[1] = {}) => apiFetch<T>(path, { ...init, refresh: true });

/** Field errors from a 400 (`detail`), keyed by field name. */
export const fieldsOf = (e: unknown): Record<string, string> => (e instanceof ApiError ? e.fields : {});
export const msgOf = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong. Please try again.");

/** Sign-in lockout info carried on the error data. */
export function lockInfo(e: unknown) {
  const d = (e instanceof ApiError ? e.data : null) as { attemptsLeft?: number; lockedUntil?: number | string } | null;
  return { attemptsLeft: d?.attemptsLeft, lockedUntil: d?.lockedUntil ? new Date(d.lockedUntil).getTime() : undefined };
}

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

// shortcut: local common-password list only, the API does the real breach check.
const COMMON = new Set(["password", "password1", "password123", "123456789012", "qwertyuiop12", "letmein12345", "welcome12345", "komputy", "komputy2026", "passw0rd1234"]);
export function strength(pw: string) {
  const breached = COMMON.has(pw.toLowerCase());
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw) && /\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 16) score++;
  if (breached) score = 0;
  return { score, label: breached ? "Common password" : ["Too weak", "Weak", "Fair", "Strong", "Very strong"][score] };
}
export const passwordOk = (pw: string) => pw.length >= 12 && strength(pw).score >= 2;
export const PW_RULE = "Use 12 or more characters, mixing letters and numbers.";

export const mmss = (ms: number) => `${String(Math.floor(ms / 60000)).padStart(2, "0")}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, "0")}`;
export const MFA_KEY = "komputy-mfa-challenge";

// Auth pages navigate client-side; app pages get a full load so proxy.ts sees the fresh session cookie.
const LOCAL = ["/sign-in", "/sign-up", "/verify-email", "/forgot-password", "/reset-password", "/invite/", "/select-workspace", "/new-workspace", "/auth/error"];
export function go(next: string | undefined, push: (href: string) => void, fallback = "/hub") {
  const to = safeNext(next, fallback);
  if (LOCAL.some((p) => to.startsWith(p))) push(to);
  else window.location.assign(to);
}

export type SP = Promise<Record<string, string | string[] | undefined>>;
export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
