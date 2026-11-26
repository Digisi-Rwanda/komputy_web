# API layer (for W1-W3)

- `api.get/post/patch/put/del<T>(path, body?, opts)` from `@/lib/api/client`. Paths are `/api/...` (or without the
  prefix). It unwraps the envelope, adds `x-request-id` and `Idempotency-Key`, refreshes once on 401, and throws
  `ApiError` (`status`, `errorType`, `message`, `fields`, `isAuth/isForbidden/isValidation/isRateLimited/isNotFound`).
- Step-up routes: `api.post(path, body, withStepUp(token))`, token from `POST /api/auth/step-up`.
- Server components: `api.get(path, { cookie: (await cookies()).toString() })`.
- Query keys live in `@/lib/query/keys.ts` (`qk`). Add yours there; realtime invalidates by these prefixes.
- Uploads: `uploadFile`, `uploadEclInput`, `uploadLeasesImport`, `uploadLeaseDocument` in `@/lib/api/upload`.
- Money and rates arrive as decimal strings: format with `moneyFromDecimal` / `percentFromDecimal` (`@/lib/format`).
- Session: `useSession()` from `@/lib/auth/session`.

One hook file per area, `src/lib/<area>/<thing>.ts`:

```ts
"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { qk } from "@/lib/query/keys";

export const useRuns = () => useQuery({ queryKey: qk.ecl.runs, queryFn: () => api.get<Run[]>("/api/ecl/runs") });

export function useComputeRun(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.post<Run>(`/api/ecl/runs/${id}/compute`),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.ecl.run(id) }),
  });
}
```

In components keep the existing toast: `onSuccess: () => toast.success(...)`, `onError: (e) => toast.error(e.message)`;
map `e.fields` onto form fields when `e.isValidation`. Use the existing skeletons and empty states for
`isPending` / `isError`. Never import mock data (`@/mock`, `@/data/mock`); `@/content/demo` is marketing-only (`npm run check:layers` fails).
