// Public entry for marketing/auth forms: the same client the app uses, with no refresh dance and friendlier fallback copy.
import { api, ApiError } from "./client.ts";

export { api, ApiError, withStepUp } from "./client.ts";

const FALLBACK: [(s: number) => boolean, string][] = [
  [(s) => s === 0 || s >= 500, "Something went wrong on our side. Please try again in a moment."],
  [(s) => s === 404, "We couldn't reach the Komputy service. Please try again, or email sales@komputy.com."],
  [(s) => s === 429, "Too many attempts. Please wait a minute and try again."],
];

/** Public call (sign-in, forms): a wrong password is a 401, so it doesn't try to refresh unless asked to (`refresh`, for the
 *  workspace forms, which need a session). Network failures become ApiError(0). */
export async function apiFetch<T>(path: string, init: { method?: string; body?: unknown; signal?: AbortSignal; refresh?: boolean } = {}): Promise<T> {
  const method = (init.method ?? (init.body !== undefined ? "POST" : "GET")).toUpperCase();
  const o = { noRefresh: !init.refresh, signal: init.signal };
  try {
    return await (method === "GET" ? api.get<T>(path, o) : method === "DELETE" ? api.del<T>(path, o)
      : method === "PATCH" ? api.patch<T>(path, init.body, o) : method === "PUT" ? api.put<T>(path, init.body, o) : api.post<T>(path, init.body, o));
  } catch (e) {
    if ((e as Error)?.name === "AbortError") throw e;
    if (!(e instanceof ApiError)) throw new ApiError(0, "network", "We couldn't reach Komputy. Check your connection and try again.");
    const generic = !e.message || e.message === "OK" || /^[A-Z][a-z ]+$/.test(e.message); // statusText-like
    const fb = FALLBACK.find(([t]) => t(e.status))?.[1];
    return Promise.reject(generic && fb ? new ApiError(e.status, e.errorType, fb, e.fields, e.data) : e);
  }
}

/** Only same-site relative redirects from the API or ?next= (no open redirects). */
export function safeNext(next: string | null | undefined, fallback = "/hub") {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : fallback;
}
