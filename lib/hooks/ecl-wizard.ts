"use client";
// New-run wizard (/ecl/runs/new/*): the draft lives on the server; its id rides in the URL (?run=<id>).
// Logic copied from komputy_web src/lib/ecl/{runs,wizard}.ts; views come from lib/app/adapters/wizard.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, ApiError } from "@/lib/api/client";
import { uploadEclInput } from "@/lib/api/upload";
import { qk } from "@/lib/query/keys";
import { ECL_REQUIRED, precheckXlsx } from "@/lib/xlsx-precheck";
import { toast } from "@/components/app/molecules/Toast";
import {
  fromSrvEad, fromSrvLgd, segmentsOf, toEad, toLgd, toPd, toWizard,
  type CheckV, type EadPreviewDto, type JobDto, type Kind, type LgdPreviewDto, type PdPreviewOutDto, type SrvEadLoanDto, type SrvLgdLoanDto, type SrvLgdPageDto, type WizardRunDto,
} from "@/lib/app/adapters/wizard";

const R = "/api/ecl/runs";
const busy = (s?: string) => s === "queued" || s === "running";
const errMsg = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong. Try again.");

/** The draft run id from ?run=. */
export const useRunId = () => useSearchParams().get("run");
/** Wizard links keep the run id. */
export const withRun = (href: string, id?: string | null) => (id ? `${href}${href.includes("?") ? "&" : "?"}run=${id}` : href);

const select = (d: WizardRunDto) => ({ run: toWizard(d), dto: d });
/** Run detail (inputs + latest validation job per scope). SSE invalidates it; while computing a 5s poll covers a dropped stream (validation polls its job instead: the detail carries every preview, ~1.5 MB). */
export const useWizardRun = (id: string | null | undefined) =>
  useQuery({
    queryKey: qk.ecl.run(id ?? ""),
    queryFn: () => api.get<WizardRunDto>(`${R}/${id}`),
    enabled: !!id,
    select,
    refetchInterval: (q) => (q.state.data?.status === "computing" ? 5000 : false),
  });

/** Every preview the wizard draws, derived once per run payload. */
export function usePreviews(dto: WizardRunDto | undefined) {
  return useMemo(() => {
    const res = (s: string) => dto?.validation.find((j) => j.scope === s && j.status === "complete")?.result;
    const pdRes = res("pd"), lgdP = res("lgd")?.preview as LgdPreviewDto | undefined, eadP = res("ead")?.preview as EadPreviewDto | undefined;
    return { pdRaw: pdRes?.pd_preview, lgd: toLgd(lgdP, segmentsOf(pdRes?.pd_preview, eadP)), lgdParams: lgdP?.parameters ?? [], ead: toEad(eadP) };
  }, [dto]);
}

/** Polls one validation job until it settles, then refreshes the run (its uploads carry the new status). */
export function useValidationJob(runId: string | null | undefined, jobId: string | null | undefined, enabled = true) {
  const qc = useQueryClient();
  return useQuery({
    queryKey: qk.ecl.job(runId ?? "", jobId ?? ""),
    enabled: enabled && !!runId && !!jobId,
    queryFn: async () => {
      const j = await api.get<JobDto>(`${R}/${runId}/validation-jobs/${jobId}`);
      if (!busy(j.status)) void qc.invalidateQueries({ queryKey: qk.ecl.run(runId!), exact: true });
      return j;
    },
    refetchInterval: (q) => (!q.state.data || busy(q.state.data.status) ? 2500 : false),
  });
}

function useRunWrite<V, T>(id: string | null | undefined, fn: (v: V) => Promise<T>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: id ? qk.ecl.run(id) : qk.ecl.runs }) });
}
export type RunFields = { name?: string; description?: string | null; reportingDate?: string | null; currency?: string };
export const useCreateRun = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (b: RunFields & { name: string }) => api.post<{ id: string; ref: string }>(R, b),
    onSuccess: () => Promise.all([qc.invalidateQueries({ queryKey: qk.ecl.runs }), qc.invalidateQueries({ queryKey: qk.ecl.quota })]),
  });
};
export const useUpdateRun = (id: string | null | undefined) => useRunWrite(id, (b: RunFields) => api.patch(`${R}/${id}`, b));
export const useValidate = (id: string | null | undefined) => useRunWrite(id, (kind: Kind) => api.post<JobDto>(`${R}/${id}/validate?scope=${kind.toLowerCase()}`));
export const useAcceptWarnings = (id: string | null | undefined) =>
  useRunWrite(id, (v: { kind: Kind; comment?: string }) => api.post<{ kind: string; accepted: number }>(`${R}/${id}/accept-warnings`, v));
export const useRemoveUpload = (id: string | null | undefined) => useRunWrite(id, (uploadId: string) => api.del(`${R}/${id}/uploads/${uploadId}`));
export const useCompute = (id: string | null | undefined) =>
  useRunWrite(id, () => api.post<{ runId: string; status: string; dispatched: boolean }>(`${R}/${id}/compute`));
/** N3: 409 run_not_computing when it already finished or failed. */
export const useCancelCompute = (id: string | null | undefined) =>
  useRunWrite(id, () => api.post<{ runId: string; status: string; dispatched: boolean }>(`${R}/${id}/compute/cancel`));

/** Presigned GET, then the browser downloads (input files, setup templates). */
async function open(path: string, missing: string) {
  try {
    const { url } = await api.get<{ url: string }>(path);
    window.location.assign(url);
  } catch (e) {
    toast(e instanceof ApiError && e.isNotFound ? missing : errMsg(e));
  }
}
export const downloadInput = (runId: string, uploadId: string) => open(`${R}/${runId}/uploads/${uploadId}/download`, "That file is no longer stored.");
// Same helper as setup/get-started (handles a missing template).
export { downloadTemplate } from "./ecl-module";

/* ---------- uploads ---------- */
export type PendingUpload = { key: string; name: string; size: number; progress: number; state: "queued" | "uploading" | "error"; error?: string };
/**
 * Browser pre-check (real xlsx, required headers) → presigned multipart PUT with progress → complete (queues validation).
 * Sequential per dataset; cancel aborts the XHR. Errors stay in the list until dismissed.
 */
export function useUploads(runId: string | null | undefined, kind: Kind) {
  const qc = useQueryClient();
  const [list, setList] = useState<PendingUpload[]>([]);
  const aborts = useRef(new Map<string, AbortController>());
  const patch = (key: string, p: Partial<PendingUpload>) => setList((l) => l.map((u) => (u.key === key ? { ...u, ...p } : u)));
  const add = useCallback(
    async (files: File[]) => {
      if (!runId || !files.length) return;
      const items = files.map((f) => ({ f, key: `${f.name}-${f.size}-${f.lastModified}-${Math.random()}` }));
      setList((l) => [...l, ...items.map(({ f, key }) => ({ key, name: f.name, size: f.size, progress: 0, state: "queued" as const }))]);
      for (const { f, key } of items) {
        const ctl = new AbortController();
        aborts.current.set(key, ctl);
        try {
          if (ctl.signal.aborted) continue;
          const pre = await precheckXlsx(f, ECL_REQUIRED[kind.toLowerCase() as "pd"]).catch(() => null); // unreadable here: let validation decide
          if (pre && !pre.ok) {
            patch(key, { state: "error", error: pre.errors.slice(0, 2).join(" ") });
            continue;
          }
          patch(key, { state: "uploading" });
          await uploadEclInput(runId, kind, f, { signal: ctl.signal, onProgress: (p) => patch(key, { progress: Math.round(p * 100) }) });
          setList((l) => l.filter((u) => u.key !== key));
        } catch (e) {
          if (ctl.signal.aborted || (e as Error).name === "AbortError") setList((l) => l.filter((u) => u.key !== key));
          else patch(key, { state: "error", error: errMsg(e) });
        } finally {
          aborts.current.delete(key);
          await qc.invalidateQueries({ queryKey: qk.ecl.run(runId), exact: true });
        }
      }
    },
    [runId, kind, qc],
  );
  const cancel = (key: string) => {
    const c = aborts.current.get(key);
    if (c) c.abort();
    else setList((l) => l.filter((u) => u.key !== key));
  };
  useEffect(() => () => aborts.current.forEach((c) => c.abort()), []);
  return { pending: list, active: list.some((u) => u.state !== "error"), add, cancel };
}

/** Re-validate once when the files changed after the last job (e.g. a second PD file joined a job already running). */
export function useAutoValidate(runId: string | null | undefined, kind: Kind, phase: string, uploading: boolean, sig: string) {
  const v = useValidate(runId);
  const done = useRef("");
  useEffect(() => {
    if (phase !== "unchecked" || uploading || !runId || done.current === sig) return;
    done.current = sig;
    v.mutate(kind, { onError: (e) => toast(errMsg(e)) });
  }, [phase, uploading, runId, sig, kind, v]);
  return v;
}

/* ---------- PD preview (stored snapshot) ---------- */
/** GET the stored PD preview; when none exists yet, POST once (queues ecl.pd_preview) and poll 3s until it lands. */
export function usePdPreview(id: string | null | undefined, enabled: boolean) {
  const qc = useQueryClient();
  const asked = useRef(false);
  const key = qk.ecl.wizard(id ?? "", "pd-preview");
  const q = useQuery({
    queryKey: key,
    enabled: enabled && !!id,
    queryFn: () => api.get<PdPreviewOutDto>(`${R}/${id}/pd-preview`),
    refetchInterval: (x) => (x.state.data?.status === "none" && asked.current ? 3000 : false),
  });
  const request = useMutation({ mutationFn: () => api.post(`${R}/${id}/pd-preview`), onSuccess: () => qc.invalidateQueries({ queryKey: key, exact: true }) });
  const { mutate } = request;
  useEffect(() => {
    if (q.data?.status === "none" && !asked.current) {
      asked.current = true;
      mutate();
    }
  }, [q.data?.status, mutate]);
  return q;
}
/** PD view: the stored snapshot when ready, else the validation result's preview (same engine arithmetic). */
export function usePd(id: string | null | undefined, dto: WizardRunDto | undefined, checks: CheckV[], accepted: boolean) {
  const snap = usePdPreview(id, accepted);
  const raw = dto?.validation.find((j) => j.scope === "pd" && j.status === "complete")?.result?.pd_preview;
  return useMemo(() => toPd(snap.data?.payload ?? raw, checks), [snap.data?.payload, raw, checks]);
}

/* ---------- LGD / EAD loan walk-throughs (server N1/N2: read the computed results) ---------- */
// The validation preview covers ≤ 5,000 loans / 20,000 rows; these cover the rest. 404 (loan not in the run) resolves to null.
const orNull = async <T,>(p: Promise<T>) => {
  try {
    return await p;
  } catch (e) {
    if (e instanceof ApiError && e.isNotFound) return null;
    throw e;
  }
};
export const useLgdLoans = (id: string | null | undefined, f: { coverage?: "none" | "partial" | "full"; q?: string; cursor?: string; limit?: number }, enabled: boolean) =>
  useQuery({
    queryKey: qk.ecl.wizard(id ?? "", "lgd-loans", f),
    enabled: enabled && !!id,
    retry: false,
    queryFn: () => orNull(api.get<SrvLgdPageDto>(`${R}/${id}/lgd/loans?${new URLSearchParams(Object.entries(f).filter(([, v]) => v).map(([k, v]) => [k, String(v)]))}`)),
    select: (d) => (d ? { ...d, loans: d.rows.map(fromSrvLgd) } : null),
  });
export const useLgdLoan = (id: string | null | undefined, loanId: string | null | undefined) =>
  useQuery({
    queryKey: qk.ecl.wizard(id ?? "", "lgd-loan", loanId),
    enabled: !!id && !!loanId,
    retry: false,
    queryFn: () => orNull(api.get<SrvLgdLoanDto>(`${R}/${id}/lgd/loans/${encodeURIComponent(loanId!)}`)),
    select: (d) => (d ? fromSrvLgd(d) : null),
  });
export const useEadLoan = (id: string | null | undefined, loanId: string | null | undefined) =>
  useQuery({
    queryKey: qk.ecl.wizard(id ?? "", "ead-loan", loanId),
    enabled: !!id && !!loanId,
    retry: false,
    queryFn: () => orNull(api.get<SrvEadLoanDto>(`${R}/${id}/ead/loans/${encodeURIComponent(loanId!)}`)),
    select: (d) => (d ? fromSrvEad(d) : null),
  });
