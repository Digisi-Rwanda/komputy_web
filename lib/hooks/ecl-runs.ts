"use client";
// Runs list, run detail, review and downloads (copied from komputy_web/src/lib/ecl/{runs,reports}.ts, returning view types).
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, withStepUp } from "@/lib/api/client";
import { qk } from "@/lib/query/keys";
import { waitForEvent } from "@/lib/realtime";
import { STATUS } from "@/components/app/atoms/StatusChip";
import {
  toDashboard, toQuota, toTrend, toRun, toRunList, toSetupChecklist,
  type DashboardDto, type DefaultsDto, type TrendDto, type QuotaDto, type RunDto, type RunListDto, type RunV, type SetupDto,
} from "@/lib/app/adapters/ecl";
import { toReview, toRunDetail, type ReviewDto, type RunDetailDto } from "@/lib/app/adapters/run";

const R = "/api/ecl/runs";
const LIVE = new Set(["computing", "validating", "queued"]);
const qs = (p: Record<string, string | number | undefined>) => {
  const s = new URLSearchParams(Object.entries(p).filter(([, v]) => v !== undefined && v !== "").map(([k, v]) => [k, String(v)])).toString();
  return s ? `?${s}` : "";
};
const label = (s: keyof typeof STATUS) => STATUS[s]?.[0] ?? s;

export type RunFilter = { q?: string; status?: string; year?: string; creator?: string; limit?: number };

/** One keyset page of runs (`cursor` = last row id), with total + facets. */
export const useRunList = (f: RunFilter, cursor?: string) =>
  useQuery({
    queryKey: qk.ecl.list({ ...f, limit: f.limit?.toString(), cursor } as Record<string, string | undefined>),
    queryFn: () => api.get<RunListDto>(`${R}${qs({ ...f, cursor })}`),
    select: (d) => toRunList(d, label),
    placeholderData: keepPreviousData,
    refetchInterval: (q) => (q.state.data?.items.some((r) => LIVE.has(r.status)) ? 5000 : false),
  });

/** Every run matching `f` (keyset pages of 200), for the CSV export. */
export async function allRuns(f: RunFilter) {
  const items: RunV[] = [];
  let cursor: string | undefined;
  do {
    const p = await api.get<RunListDto>(`${R}${qs({ ...f, limit: 200, cursor })}`);
    items.push(...p.items.map((r) => toRun(r)));
    cursor = p.nextCursor ?? undefined;
  } while (cursor);
  return items;
}

export const useQuota = () => useQuery({ queryKey: qk.ecl.quota, queryFn: () => api.get<QuotaDto>(`${R}/quota`), select: toQuota });

/** G9: ECL trend over the last `months` (6/12/24); under the dashboard key so run changes refresh it. */
export const useTrend = (months: number) =>
  useQuery({ queryKey: [...qk.ecl.dashboard, "trend", months], queryFn: () => api.get<TrendDto[]>(`/api/ecl/trend?months=${months}`), select: toTrend, placeholderData: keepPreviousData });
export const useDashboard = () => useQuery({ queryKey: qk.ecl.dashboard, queryFn: () => api.get<DashboardDto>("/api/ecl/dashboard"), select: (d) => toDashboard(d) });

/** Setup checklist for the empty overview. Defaults may be forbidden for some roles; the checklist then shows "not set". */
export const useSetupChecklist = (enabled = true) =>
  useQuery({
    queryKey: [...qk.ecl.setup, "checklist"],
    enabled,
    queryFn: async () => {
      const [s, d] = await Promise.all([api.get<SetupDto>("/api/ecl/setup"), api.get<DefaultsDto>("/api/ecl/setup/defaults").catch(() => null)]);
      return toSetupChecklist(s, d);
    },
  });

/** Run detail. Realtime invalidates it; polling covers a dropped stream while the engine works. */
export const useRun = (id: string) =>
  useQuery({
    queryKey: qk.ecl.run(id),
    queryFn: () => api.get<RunDetailDto>(`${R}/${id}`),
    select: (d) => toRunDetail(d),
    refetchInterval: (q) => (q.state.data && LIVE.has(q.state.data.status) ? 5000 : false),
  });

export const useReview = (id: string, enabled = true) =>
  useQuery({ queryKey: qk.ecl.review(id), queryFn: () => api.get<ReviewDto>(`${R}/${id}/review`), select: toReview, enabled });
export const useReviewers = (id: string, enabled = true) =>
  useQuery({ queryKey: [...qk.ecl.review(id), "reviewers"], queryFn: () => api.get<{ id: string; name: string; initials: string }[]>(`${R}/${id}/review/reviewers`), enabled, retry: false });

function useRunWrite<V, T>(fn: (v: V) => Promise<T>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => Promise.all([qc.invalidateQueries({ queryKey: qk.ecl.runs }), qc.invalidateQueries({ queryKey: qk.ecl.dashboard }), qc.invalidateQueries({ queryKey: qk.ecl.quota })]),
  });
}
export const useRerun = () => useRunWrite((id: string) => api.post<RunDto>(`${R}/${id}/rerun`, {}));
export const useDuplicate = () => useRunWrite((id: string) => api.post<RunDto>(`${R}/${id}/duplicate`, {}));
export const useDeleteRun = () => useRunWrite((id: string) => api.del(`${R}/${id}`));
export const useArchive = () => useRunWrite((id: string) => api.post<ReviewDto>(`${R}/${id}/review/archive`, {}));
export const useRetryCompute = () => useRunWrite((id: string) => api.post(`${R}/${id}/compute`));

export type Decision = "submit" | "resubmit" | "return" | "sign-off" | "comment";
/** Review decisions. sign-off carries the step-up token from POST /api/auth/step-up. */
export function useDecide(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { d: Decision; comment?: string; reviewerId?: string; stepUp?: string }) =>
      api.post<ReviewDto>(`${R}/${id}/review/${v.d}`, { comment: v.comment || undefined, reviewerId: v.reviewerId }, v.stepUp ? withStepUp(v.stepUp) : undefined),
    onSuccess: (r) => {
      qc.setQueryData(qk.ecl.review(id), r);
      return Promise.all([qc.invalidateQueries({ queryKey: qk.ecl.run(id) }), qc.invalidateQueries({ queryKey: qk.ecl.dashboard })]);
    },
  });
}

/* ---------- downloads ---------- */
type Download = { url: string; expiresAt: string };
/** Opens a presigned link (the browser downloads it; nothing passes through the API). */
export async function openDownload(p: Promise<Download>) {
  const { url } = await p;
  window.location.assign(url);
}
export const outputDownload = (runId: string, kind: string) => openDownload(api.get<Download>(`${R}/${runId}/outputs/${kind}/download`));
export const inputDownload = (runId: string, uploadId: string) => openDownload(api.get<Download>(`${R}/${runId}/uploads/${uploadId}/download`));
// Template downloads live with the module hooks (handles 404 template_not_found).
export { downloadTemplate } from "@/lib/hooks/ecl-module";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Queue the bundle (202), then download on whichever lands first: ecl.bundle.ready or GET :id/reports/:jobId (3 s poll). false = still building after ~5 min. */
async function bundleAndFetch(runId: string, kind: "workbooks" | "inputs") {
  const ready = waitForEvent((e) => e.type === "ecl.bundle.ready" && e.data.runId === runId && (e.data.kind ?? kind) === kind, 300_000);
  const { jobId } = await api.post<{ jobId?: string }>(`${R}/${runId}/bundle`, { kind });
  let settled = false;
  const poll = (async () => {
    for (let i = 0; jobId && i < 100 && !settled; i++) {
      await sleep(3000);
      if (settled) break;
      const s = await api.get<{ status: "pending" | "ready" | "failed"; fileId: string | null; error: string | null }>(`${R}/${runId}/reports/${jobId}`);
      if (s.status === "ready" && s.fileId) return s.fileId;
      if (s.status === "failed") throw new Error(s.error ?? "The bundle failed. Try again.");
    }
    return null;
  })();
  poll.catch(() => undefined);
  try {
    const fileId = await Promise.race([ready.then((e) => (e?.data.fileId ? String(e.data.fileId) : poll)), poll]);
    if (!fileId) return false;
    await openDownload(api.get<Download>(`/api/ecl/files/${fileId}/download`));
    return true;
  } finally {
    settled = true;
  }
}
export const useBundle = () => useMutation({ mutationFn: (v: { runId: string; kind?: "workbooks" | "inputs" }) => bundleAndFetch(v.runId, v.kind ?? "workbooks") });
/** Rebuild the output workbooks (202); outputs refetch when ecl.run.workbooks_ready arrives (or after 2 min). */
export function useRebuildWorkbooks(runId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const done = waitForEvent((e) => e.type === "ecl.run.workbooks_ready" && e.data.runId === runId, 120_000);
      await api.post(`${R}/${runId}/workbooks`);
      void done.then(() => qc.invalidateQueries({ queryKey: qk.ecl.results(runId, "outputs") }));
    },
  });
}
