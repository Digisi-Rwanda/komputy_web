"use client";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "@/lib/api/client";
import { uploadEclInput } from "@/lib/api/upload";
import { useSession } from "@/lib/auth/session";
import { qk } from "@/lib/query/keys";
import type {
  Download,
  EclRun,
  Job,
  Kind,
  PdPreviewOut,
  Quota,
  Review,
  Reviewer,
  RunDetail,
  RunList,
  Upload,
} from "@/lib/ecl/types";

const R = "/api/ecl/runs";
const LIVE = new Set(["computing", "validating"]);

export type RunQuery = { q?: string; status?: string; year?: string; creator?: string; not?: string; offset?: number; limit?: number };
const runsUrl = (f: RunQuery & { cursor?: string }) =>
  `${R}?${new URLSearchParams(Object.entries(f).filter(([, v]) => v !== undefined && v !== "").map(([k, v]) => [k, String(v)]))}`;
/** One server page of runs: filters (status, year, creator, IS NOT via `not`), search and offset paging with `total` + facets. */
export const useRunList = (f: RunQuery) =>
  useQuery({ queryKey: qk.ecl.list(f as Record<string, string | undefined>), queryFn: () => api.get<RunList>(runsUrl(f)), placeholderData: keepPreviousData });
/** Every run matching `f` (keyset pages of 200), for the on-demand CSV export. */
export async function allRuns(f: RunQuery) {
  const items: EclRun[] = [];
  let cursor: string | undefined;
  do {
    const p: RunList = await api.get<RunList>(runsUrl({ ...f, offset: undefined, limit: 200, cursor }));
    items.push(...p.items);
    cursor = p.nextCursor ?? undefined;
  } while (cursor);
  return items;
}
export const useComputedRuns = () =>
  useQuery({
    queryKey: qk.ecl.computed,
    queryFn: () => api.get<EclRun[]>("/api/ecl/computed-runs"),
  });
export const useQuota = () =>
  useQuery({
    queryKey: qk.ecl.quota,
    queryFn: () => api.get<Quota>(`${R}/quota`),
  });

/** Run detail. Realtime invalidates it; polling covers a dropped stream while the engine works. */
export const useRun = (id: string | null | undefined) =>
  useQuery({
    queryKey: qk.ecl.run(id ?? ""),
    queryFn: () => api.get<RunDetail>(`${R}/${id}`),
    enabled: !!id,
    refetchInterval: (q) =>
      q.state.data &&
      (LIVE.has(q.state.data.status) ||
        q.state.data.validation.some(
          (j) => j.status === "queued" || j.status === "running",
        ))
        ? 5000
        : false,
  });

/** Polls one validation job until it settles, then refreshes the run (uploads carry the new status). */
export function useValidationJob(
  runId: string | undefined,
  jobId: string | null | undefined,
) {
  const qc = useQueryClient();
  return useQuery({
    queryKey: qk.ecl.job(runId ?? "", jobId ?? ""),
    enabled: !!runId && !!jobId,
    queryFn: async () => {
      const j = await api.get<Job>(`${R}/${runId}/validation-jobs/${jobId}`);
      if (j.status !== "queued" && j.status !== "running")
        void qc.invalidateQueries({
          queryKey: qk.ecl.run(runId!),
          exact: true,
        });
      return j;
    },
    refetchInterval: (q) =>
      !q.state.data ||
      q.state.data.status === "queued" ||
      q.state.data.status === "running"
        ? 2500
        : false,
  });
}

function useRunWrite<V, T>(fn: (v: V) => Promise<T>, id?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: id ? qk.ecl.run(id) : qk.ecl.runs }),
  });
}
export type NewRun = {
  name: string;
  description?: string | null;
  reportingDate?: string | null;
  currency?: string;
};
export const useCreateRun = () =>
  useRunWrite((b: NewRun) => api.post<EclRun>(R, b));
export const useUpdateRun = (id: string) =>
  useRunWrite((b: Partial<NewRun>) => api.patch<EclRun>(`${R}/${id}`, b), id);
export const useDeleteRun = () =>
  useRunWrite((id: string) => api.del(`${R}/${id}`));
export const useRerun = () =>
  useRunWrite((v: { id: string; name?: string }) =>
    api.post<EclRun>(`${R}/${v.id}/rerun`, { name: v.name }),
  );
export const useDuplicate = () =>
  useRunWrite((v: { id: string; name?: string }) =>
    api.post<EclRun>(`${R}/${v.id}/duplicate`, { name: v.name }),
  );
/** Stored PD preview (GET); `request` queues ecl.pd_preview and the query polls until the snapshot lands. */
export function usePdPreview(id: string, enabled: boolean) {
  const qc = useQueryClient();
  const [requested, setRequested] = useState(false);
  const key = [...qk.ecl.run(id), "pd-preview"];
  const q = useQuery({
    queryKey: key,
    enabled: enabled && !!id,
    queryFn: () => api.get<PdPreviewOut>(`${R}/${id}/pd-preview`),
    refetchInterval: (x) => (x.state.data?.status === "none" && requested ? 3000 : false),
  });
  const request = useMutation({
    mutationFn: () => api.post(`${R}/${id}/pd-preview`),
    onSuccess: () => { setRequested(true); void qc.invalidateQueries({ queryKey: key, exact: true }); },
  });
  return { ...q, request };
}
export const useSampleRun = () =>
  useRunWrite(() => api.post<EclRun>("/api/ecl/sample"));
export const useCompute = (id: string) =>
  useRunWrite(
    () =>
      api.post<{ runId: string; status: string; dispatched: boolean }>(
        `${R}/${id}/compute`,
      ),
    id,
  );
export const useComputeAny = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.post(`${R}/${id}/compute`),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.ecl.runs }),
  });
};
export const useUpload = (id: string) =>
  useRunWrite(
    (v: {
      kind: Kind;
      file: File;
      onProgress?: (f: number) => void;
      signal?: AbortSignal;
    }) =>
      uploadEclInput<Upload>(id, v.kind, v.file, {
        onProgress: v.onProgress,
        signal: v.signal,
      }),
    id,
  );
export const useValidate = (id: string) =>
  useRunWrite(
    (kind: Kind) =>
      api.post<Job>(`${R}/${id}/validate?scope=${kind.toLowerCase()}`),
    id,
  );
export const useAcceptWarnings = (id: string) =>
  useRunWrite(
    (v: { kind: Kind; comment?: string }) =>
      api.post<{ kind: string; accepted: number }>(
        `${R}/${id}/accept-warnings`,
        v,
      ),
    id,
  );
export const inputDownload = (id: string, uploadId: string) =>
  api.get<Download>(`${R}/${id}/uploads/${uploadId}/download`);

// Review (maker-checker)
export const useReview = (id: string, enabled = true) =>
  useQuery({
    queryKey: qk.ecl.review(id),
    queryFn: () => api.get<Review>(`${R}/${id}/review`),
    enabled,
  });
export const useReviewers = (id: string, enabled = true) =>
  useQuery({
    queryKey: [...qk.ecl.review(id), "reviewers"],
    queryFn: () => api.get<Reviewer[]>(`${R}/${id}/review/reviewers`),
    enabled,
  });
export type Decision =
  "submit" | "resubmit" | "return" | "sign-off" | "comment";
export const useArchive = () => useRunWrite((id: string) => api.post<Review>(`${R}/${id}/review/archive`, {}));
export function useDecide(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { d: Decision; comment?: string; reviewerId?: string }) =>
      api.post<Review>(`${R}/${id}/review/${v.d}`, {
        comment: v.comment || undefined,
        reviewerId: v.reviewerId,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.ecl.run(id) }),
  });
}

/** Who may do what in ECL (mirrors the API's ecl.prepare / ecl.review; workspace admins hold both). */
export function useEclAccess() {
  const { user, role } = useSession();
  const admin = role === "owner" || role === "admin";
  return { userId: user.id, admin, canPrepare: admin || user.ecl === "analyst" || user.ecl === "reviewer", canReview: admin || user.ecl === "reviewer" };
}
