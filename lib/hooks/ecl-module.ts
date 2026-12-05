"use client";
// ECL module hooks: compare, reports, setup, get-started, sample run.
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type ApiError } from "@/lib/api/client";
import { toast } from "@/components/app/molecules/Toast";
import { qk } from "@/lib/query/keys";
import { waitForEvent } from "@/lib/realtime";
import { useSession } from "@/lib/auth/session";
import {
  toCompare, toExport, toRun, toSetup,
  type ComparisonDto, type DefaultsDto, type DownloadDto, type ExportsDto, type ExportStatusDto, type KindDto, type QueuedDto, type RunDto, type SetupDto,
} from "@/lib/app/adapters/module";

/* ---------- runs ---------- */
export const useComputedRuns = () => useQuery({ queryKey: qk.ecl.computed, queryFn: () => api.get<RunDto[]>("/api/ecl/computed-runs"), select: (d) => d.map(toRun) });
export const useRun = (id?: string) => useQuery({ queryKey: qk.ecl.run(id ?? ""), queryFn: () => api.get<RunDto>(`/api/ecl/runs/${id}`), select: toRun, enabled: !!id });

/** Server computes the comparison on read (SQL over loan summaries), so there is no "compute comparison" job. */
export const useCompare = (a?: string, b?: string) =>
  useQuery({ queryKey: qk.ecl.compare(a ?? "", b ?? ""), queryFn: () => api.get<ComparisonDto>(`/api/ecl/compare?a=${a}&b=${b}`), select: toCompare, enabled: !!a && !!b && a !== b });

export function useSampleRun() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.post<RunDto>("/api/ecl/sample"),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.ecl.runs }),
  });
}

/* ---------- permissions ---------- */
/** Mirrors server policy `ecl.review`: workspace admin/owner, or ECL reviewer. UI hint only; the server decides. */
export function useCanReview() {
  const s = useSession();
  const d = s.data;
  return { loading: s.loading, can: !!d && (d.workspaceRole === "owner" || d.workspaceRole === "admin" || d.services.ecl === "reviewer"), role: d?.services.ecl ?? "none" };
}

/* ---------- downloads ---------- */
/** Presigned link: the browser downloads it directly; nothing passes through the API. */
export async function openDownload(p: Promise<DownloadDto>) {
  window.location.assign((await p).url);
}
export const fileDownload = (fileId: string) => openDownload(api.get<DownloadDto>(`/api/ecl/files/${fileId}/download`));
/** Templates are seeded per workspace; the 404 toast is only a fallback for a kind with no file. */
export const downloadTemplate = (kind: string) =>
  openDownload(api.get<DownloadDto>(`/api/ecl/setup/templates/${kind.toUpperCase()}/download`))
    .catch((e: ApiError) => toast(e.status === 404 ? `The ${kind} template isn’t available for this workspace yet. Ask Komputy support.` : e.message));

/* ---------- reports ---------- */
export const useReportKinds = () => useQuery({ queryKey: [...qk.ecl.exports, "kinds"], queryFn: () => api.get<KindDto[]>("/api/ecl/reports/kinds"), staleTime: Infinity });
/** Cursor-paged; "Show more" calls fetchNextPage. Polls while any loaded row is pending. */
export const useExports = () =>
  useInfiniteQuery({
    queryKey: qk.ecl.exports,
    initialPageParam: "",
    queryFn: ({ pageParam }) => api.get<ExportsDto>(`/api/ecl/reports/exports?limit=50${pageParam ? `&cursor=${encodeURIComponent(pageParam)}` : ""}`),
    getNextPageParam: (p) => p.nextCursor ?? undefined,
    select: (d) => d.pages.flatMap((p) => p.items.map(toExport)),
    refetchInterval: (q) => (q.state.data?.pages.some((p) => p.items.some((e) => e.status === "pending")) ? 3000 : false),
  });

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
/**
 * Queue a job, then download on whichever comes first: its realtime ready event or GET /runs/:id/reports/:jobId
 * (every 3 s, so a missed event doesn't strand it). Resolves false after 5 min (it still lands in Recent exports).
 */
async function queueAndFetch(type: "ecl.report.ready" | "ecl.bundle.ready", runId: string, kind: string, queue: () => Promise<QueuedDto>) {
  const ready = waitForEvent((e) => e.type === type && e.data.runId === runId && e.data.kind === kind, 300_000);
  const { jobId } = await queue();
  let settled = false;
  const poll = (async () => {
    for (let i = 0; jobId && i < 100 && !settled; i++) {
      await sleep(3000);
      if (settled) break;
      const s = await api.get<ExportStatusDto>(`/api/ecl/runs/${runId}/reports/${jobId}`);
      if (s.status === "ready" && s.fileId) return s.fileId;
      if (s.status === "failed") throw new Error(s.error ?? "The export failed. Try again.");
    }
    return null;
  })();
  poll.catch(() => undefined); // a late failure after the event already won is not unhandled
  try {
    const fileId = await Promise.race([ready.then((e) => (e?.data.fileId ? String(e.data.fileId) : poll)), poll]);
    if (!fileId) return false;
    await fileDownload(fileId);
    return true;
  } finally {
    settled = true;
  }
}
export function useGenerateReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { runId: string; kind: string; format: "xlsx" | "csv"; compareRunId?: string }) =>
      queueAndFetch("ecl.report.ready", v.runId, v.kind, () => api.post<QueuedDto>(`/api/ecl/runs/${v.runId}/reports`, { kind: v.kind, format: v.format, compareRunId: v.compareRunId })),
    onSettled: () => qc.invalidateQueries({ queryKey: qk.ecl.exports }),
  });
}
export function useBundle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { runId: string; kind?: "workbooks" | "inputs" }) =>
      queueAndFetch("ecl.bundle.ready", v.runId, v.kind ?? "workbooks", () => api.post<QueuedDto>(`/api/ecl/runs/${v.runId}/bundle`, { kind: v.kind ?? "workbooks" })),
    onSettled: () => qc.invalidateQueries({ queryKey: qk.ecl.exports }),
  });
}

/* ---------- setup ---------- */
const S = "/api/ecl/setup";
export const useSetup = () => useQuery({ queryKey: qk.ecl.setup, queryFn: () => api.get<SetupDto>(S), select: toSetup });
export const useDefaults = () => useQuery({ queryKey: [...qk.ecl.setup, "defaults"], queryFn: () => api.get<DefaultsDto>(`${S}/defaults`) });

function useSetupWrite<V, T>(fn: (v: V) => Promise<T>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: qk.ecl.setup }) });
}
export const useSaveSegment = () =>
  useSetupWrite((v: { id?: string; name: string; code?: string | null; isActive?: boolean }) =>
    v.id ? api.patch(`${S}/segments/${v.id}`, { name: v.name, isActive: v.isActive }) : api.post(`${S}/segments`, { name: v.name, code: v.code || null }));
export const useBatchSegments = () => useSetupWrite((segments: { name: string; code?: string | null }[]) => api.post(`${S}/segments/batch`, { segments }));
export const useDeleteSegment = () => useSetupWrite((id: string) => api.del(`${S}/segments/${id}`));
/** Haircut is a percent string "0".."100" (two decimals). */
export const useSaveCollateral = () =>
  useSetupWrite((v: { id?: string; name: string; haircut: string; timeToRealize: number; isActive?: boolean }) =>
    v.id ? api.patch(`${S}/collateral-types/${v.id}`, { name: v.name, haircut: v.haircut, timeToRealize: v.timeToRealize, isActive: v.isActive })
      : api.post(`${S}/collateral-types`, { name: v.name, haircut: v.haircut, timeToRealize: v.timeToRealize }));
export const useBatchCollateral = () => useSetupWrite((items: { name: string; haircut: string; timeToRealize: number }[]) => api.post(`${S}/collateral-types/batch`, { items }));
export const useDeleteCollateral = () => useSetupWrite((id: string) => api.del(`${S}/collateral-types/${id}`));
export const useSaveThresholds = () => useSetupWrite((v: Record<string, string | number>) => api.put(`${S}/thresholds`, v));
export const useSaveDefaults = () => useSetupWrite((v: { currency: string; reviewerId: string | null }) => api.put<DefaultsDto>(`${S}/defaults`, v));
