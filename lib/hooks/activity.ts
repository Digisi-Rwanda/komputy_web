"use client";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { qk } from "@/lib/query/keys";
import { toEvent, type ActivityPage } from "@/lib/app/adapters/shell";

/** from/to: inclusive ISO dates (YYYY-MM-DD). */
export type ActivityFilter = { actor?: string; service?: string; q?: string; from?: string; to?: string };
const qs = (f: ActivityFilter & { limit: number; before?: string }) =>
  new URLSearchParams(Object.entries(f).filter(([, v]) => v !== undefined && v !== "").map(([k, v]) => [k, String(v)])).toString();

/** Keyset paging: `before` = last row id of the previous page. */
export function useActivity(f: ActivityFilter, limit = 50) {
  return useInfiniteQuery({
    queryKey: qk.activityList({ ...f, limit }),
    queryFn: ({ pageParam }) => api.get<ActivityPage>(`/api/activity?${qs({ ...f, limit, before: pageParam })}`),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (p) => p.nextCursor ?? undefined,
    select: (d) => ({ events: d.pages.flatMap((p) => p.items.map(toEvent)), total: d.pages[0]?.total ?? 0 }),
  });
}

/** Latest few events (home card). */
export function useRecentActivity(limit = 5) {
  return useQuery({
    queryKey: qk.activityList({ limit }),
    queryFn: () => api.get<ActivityPage>(`/api/activity?limit=${limit}`),
    select: (d) => d.items.map(toEvent),
  });
}
