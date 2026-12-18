// Typed fetch wrapper for the NestJS API. Every response is {success, message, errorType, data}; we return data or throw ApiError.
type Detail = { loc: (string | number)[]; msg: string }[];
type Envelope<T> = { success: boolean; message: string; errorType: string | null; data: T; detail?: Detail };

export class ApiError extends Error {
  // Plain fields, not parameter properties: node strip-types (adapter tests) rejects those.
  readonly status: number; readonly errorType: string; readonly fields: Record<string, string>; readonly data: unknown;
  constructor(status: number, errorType: string, message: string, fields: Record<string, string> = {}, data: unknown = null) {
    super(message);
    this.status = status; this.errorType = errorType; this.fields = fields; this.data = data;
    this.name = "ApiError";
  }
  get isAuth() { return this.status === 401; }
  get isForbidden() { return this.status === 403; }
  get isNotFound() { return this.status === 404; }
  get isValidation() { return this.status === 422; }
  get isRateLimited() { return this.status === 429; }
}

export type ApiOptions = {
  /** Server side only: forward the incoming request's cookie header. */
  cookie?: string;
  /** x-step-up-token from POST /api/auth/step-up (see withStepUp). */
  stepUpToken?: string;
  idempotencyKey?: string;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  /** Internal: skip the 401 → refresh → retry dance. */
  noRefresh?: boolean;
};

export const withStepUp = (token: string): ApiOptions => ({ stepUpToken: token });

const isServer = typeof window === "undefined";
const base = () => (isServer ? ((process.env.API_URL ? process.env.API_URL.replace(/^(?!https?:\/\/)/, "http://") : "http://localhost:4100")) : ""); // Render hostport has no scheme
const uuid = () => globalThis.crypto.randomUUID();

const fieldsOf = (d?: Detail) => Object.fromEntries((d ?? []).map((x) => [String(x.loc.at(-1) ?? ""), x.msg]));

let refreshing: Promise<number> | null = null;
/** One shared refresh for every concurrent 401 (browser only; the server can't rotate the user's cookies). Resolves to the
 *  HTTP status, 0 when the API couldn't be reached. A refresh token works once and the API ends the session if one comes
 *  back twice, so tabs take turns (the lock) and leaving the page doesn't lose the answer (keepalive). */
function refresh() {
  const post = () => fetch("/api/auth/refresh", { method: "POST", credentials: "include", keepalive: true, headers: { "x-request-id": uuid() } }).then((r) => r.status);
  refreshing ??= Promise.resolve(navigator.locks ? navigator.locks.request("komputy-refresh", post) : post())
    .catch(() => 0)
    .finally(() => { refreshing = null; });
  return refreshing;
}

/** Tell the API this person is still here: a refresh is the one thing that counts as activity there. */
export async function keepSession() {
  if ((await refresh()) === 401) window.dispatchEvent(new Event("auth:expired"));
}

async function request<T>(method: string, path: string, body?: unknown, o: ApiOptions = {}): Promise<T> {
  const headers: Record<string, string> = { "x-request-id": uuid(), ...o.headers };
  if (body !== undefined) headers["content-type"] = "application/json";
  if (method !== "GET") headers["idempotency-key"] = o.idempotencyKey ?? uuid();
  if (o.stepUpToken) headers["x-step-up-token"] = o.stepUpToken;
  if (isServer && o.cookie) headers.cookie = o.cookie;

  const res = await fetch(`${base()}${path.startsWith("/api") ? path : `/api${path}`}`, {
    method, headers, credentials: "include", cache: "no-store", signal: o.signal,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (res.status === 401 && !isServer && !o.noRefresh && !path.includes("/auth/refresh")) {
    // Same idempotency key on retry so a write the API already applied is not applied twice.
    const status = await refresh();
    if (status >= 200 && status < 300) return request<T>(method, path, body, { ...o, idempotencyKey: headers["idempotency-key"], noRefresh: true });
    if (status === 401) window.dispatchEvent(new Event("auth:expired")); // anything else is the API being away, not a session that ended
  }

  const env = (await res.json().catch(() => null)) as Envelope<T> | null;
  if (!res.ok || !env || env.success === false) {
    throw new ApiError(res.status, env?.errorType ?? (res.status >= 500 ? "internal" : "bad_request"), env?.message ?? res.statusText, fieldsOf(env?.detail), env?.data ?? null);
  }
  return env.data;
}

export const api = {
  get: <T>(path: string, o?: ApiOptions) => request<T>("GET", path, undefined, o),
  post: <T>(path: string, body?: unknown, o?: ApiOptions) => request<T>("POST", path, body ?? {}, o),
  patch: <T>(path: string, body?: unknown, o?: ApiOptions) => request<T>("PATCH", path, body ?? {}, o),
  put: <T>(path: string, body?: unknown, o?: ApiOptions) => request<T>("PUT", path, body ?? {}, o),
  del: <T>(path: string, o?: ApiOptions) => request<T>("DELETE", path, undefined, o),
};

// Every query/mutation error is an ApiError (request() only throws ApiError besides network/abort errors).
declare module "@tanstack/react-query" { interface Register { defaultError: ApiError } }
