"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { qk } from "@/lib/query/keys";
import { waitForEvent } from "@/lib/realtime";
import type { Download, ExportRow } from "@/lib/ecl/types";

export const useExports = () => useQuery({ queryKey: qk.ecl.exports, queryFn: () => api.get<ExportRow[]>("/api/ecl/reports/exports") });
export const useReportKinds = () => useQuery({ queryKey: [...qk.ecl.exports, "kinds"], queryFn: () => api.get<{ id: string; name: string; twoRuns: boolean }[]>("/api/ecl/reports/kinds"), staleTime: Infinity });

/** Opens a presigned link (the browser downloads it; nothing passes through the API). */
export async function open(p: Promise<Download>) {
  const { url } = await p;
  window.location.assign(url);
}
export const fileDownload = (fileId: string) => open(api.get<Download>(`/api/ecl/files/${fileId}/download`));
export const outputDownload = (runId: string, kind: string) => open(api.get<Download>(`/api/ecl/runs/${runId}/outputs/${kind}/download`));

type Queued = { jobId?: string };
type ExportStatus = { status: "pending" | "ready" | "failed"; fileId: string | null; error: string | null };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
/**
 * Queue a job, then download on whichever comes first: its realtime ready event or `GET /runs/:id/reports/:jobId`
 * (polled every 3 s, so a missed event doesn't strand the export). Resolves false after ~5 min (it lands in Recent exports).
 */
async function queueAndFetch(type: "ecl.report.ready" | "ecl.bundle.ready", runId: string, kind: string, queue: () => Promise<Queued>) {
  const ready = waitForEvent((e) => e.type === type && e.data.runId === runId && e.data.kind === kind, 300_000);
  const { jobId } = await queue();
  let settled = false;
  const poll = (async () => {
    for (let i = 0; jobId && i < 100 && !settled; i++) {
      await sleep(3000);
      if (settled) break;
      const s = await api.get<ExportStatus>(`/api/ecl/runs/${runId}/reports/${jobId}`);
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
      queueAndFetch("ecl.report.ready", v.runId, v.kind, () => api.post<Queued>(`/api/ecl/runs/${v.runId}/reports`, { kind: v.kind, format: v.format, compareRunId: v.compareRunId })),
    onSettled: () => qc.invalidateQueries({ queryKey: qk.ecl.exports }),
  });
}
export function useBundle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { runId: string; kind?: "workbooks" | "inputs" }) =>
      queueAndFetch("ecl.bundle.ready", v.runId, v.kind ?? "workbooks", () => api.post<Queued>(`/api/ecl/runs/${v.runId}/bundle`, { kind: v.kind ?? "workbooks" })),
    onSettled: () => qc.invalidateQueries({ queryKey: qk.ecl.exports }),
  });
}
