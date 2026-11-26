"use client";
import { useInfiniteQuery, useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { qk } from "@/lib/query/keys";
import type { AuditFilter, AuditPage } from "./types";

const qs = (f: AuditFilter) => new URLSearchParams(Object.entries(f).filter(([, v]) => v != null && v !== "").map(([k, v]) => [k, String(v)])).toString();

/** "activity" = member feed (/api/activity), "audit" = admin audit log (/api/audit). Paged by nextCursor. */
export const useAuditFeed = (source: "activity" | "audit", f: AuditFilter = {}) =>
  useInfiniteQuery({
    queryKey: [...qk.activityList(f), source],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) => api.get<AuditPage>(`/api/${source}?${qs({ ...f, before: pageParam })}`),
    getNextPageParam: (p) => p.nextCursor ?? undefined,
  });

export const auditCsvUrl = (f: AuditFilter = {}) => `/api/audit/export.csv?${qs(f)}`;
export const useVerifyAudit = () => useMutation({ mutationFn: () => api.post<{ ok: boolean; brokenAt: number | null }>("/api/audit/verify") });
