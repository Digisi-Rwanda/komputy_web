"use client";
import { useEffect, useRef } from "react";
// Leases hooks: one query per endpoint, every write invalidates qk.leases.all (realtime does the same on leases.* events).
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, ApiError, withStepUp } from "@/lib/api/client";
import { uploadLeaseDocument, uploadLeasesImport, uploadLeasesIntake } from "@/lib/api/upload";
import { qk } from "@/lib/query/keys";
import { waitForEvent } from "@/lib/realtime";
import {
  type ClassFacts,
  type LeaseClassification,
  composeOverview, currentPeriod, fromDashboard, toClose, toDetail, toJournal, toRegister,
  type AuditRow, type Batch, type BatchSummary, type Calc, type CloseDto, type DashboardDto, type EventIn, type EventPreview, type ImportBatch, type InboxDto,
  type CpiLease, type IntakeBatch, type IntakeItem, type IntakeSettings, type LeaseDetailDto, type LeaseNotes, type Period, type Portfolio, type RateOut, type RegisterFilter, type RegisterList, type ReportFile,
  type ReportKind, type SavedView, type ScheduleDto, type Setup, type SheetMapping,
} from "@/lib/app/adapters/leases";

const R = "/api/leases/register";
const P = (id: string, s = "") => `${R}/${id}${s}`;
const qs = (f: object) => new URLSearchParams(Object.entries(f).filter(([, v]) => v !== undefined && v !== "").map(([k, v]) => [k, String(v)])).toString();

function useWrite<V, Res>(fn: (v: V) => Promise<Res>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: qk.leases.all }) });
}
/** Presigned URLs: navigate so the browser downloads with the signed filename. */
export const openUrl = (p: Promise<{ url: string }>) => p.then(({ url }) => window.location.assign(url));
export const errText = (e: unknown) => (e instanceof ApiError ? e.message : "Something went wrong. Try again.");

/* ---------- overview ---------- */
/** GET /leases/dashboard (N6); only on a 404 (older server) composed from portfolio + close + inbox. */
export function useLeasesOverview() {
  const dash = useQuery({ queryKey: [...qk.leases.all, "dashboard"], queryFn: () => api.get<DashboardDto>("/api/leases/dashboard"), retry: (n, e) => !(e instanceof ApiError && e.status < 500) && n < 2 });
  const fallback = dash.error instanceof ApiError && dash.error.status === 404;
  const portfolio = useQuery({ queryKey: qk.leases.portfolio(""), queryFn: () => api.get<Portfolio>("/api/leases/reports/portfolio"), enabled: fallback, retry: false });
  const periods = usePeriods(fallback);
  const key = currentPeriod(periods.data);
  const close = useQuery({ queryKey: qk.leases.closePeriod(key ?? ""), queryFn: () => api.get<CloseDto>(`/api/leases/close/${key}`), enabled: fallback && !!key });
  const inbox = useInboxRaw(fallback);
  if (dash.data) return { data: fromDashboard(dash.data), isLoading: false, error: null };
  return {
    data: fallback && !portfolio.isLoading && !inbox.isLoading ? composeOverview(portfolio.data, close.data, key, inbox.data) : undefined,
    isLoading: dash.isLoading || (fallback && (portfolio.isLoading || inbox.isLoading)),
    error: fallback ? (portfolio.isError && inbox.isError ? portfolio.error : null) : dash.error,
  };
}

/* ---------- register ---------- */
export const useRegister = (f: RegisterFilter, enabled = true) =>
  useQuery({ queryKey: [...qk.leases.register, "list", f], queryFn: () => api.get<RegisterList>(`${R}?${qs(f)}`), placeholderData: keepPreviousData, select: (d) => ({ ...toRegister(d), raw: d.items }), enabled });
/** The whole filtered register (no page), for CSV export. */
export const fetchRegister = (f: RegisterFilter) => api.get<RegisterList>(`${R}?${qs({ ...f, page: undefined, pageSize: 500 })}`);
export const useSavedViews = () => useQuery({ queryKey: qk.leases.views, queryFn: () => api.get<SavedView[]>(`${R}/views`) });
export const useCounterparties = () => useQuery({ queryKey: qk.leases.counterparties, queryFn: () => api.get<{ id: string; name: string; vendorRef: string | null }[]>(`${R}/counterparties`) });
export const useSaveView = () => useWrite((b: { name: string; query: string; shared: boolean }) => api.post<{ id: string }>(`${R}/views`, b));
export const useDeleteView = () => useWrite((id: string) => api.del(`${R}/views/${id}`));
export const useAddCounterparty = () => useWrite((b: { name: string }) => api.post<{ id: string }>(`${R}/counterparties`, b));
export const useBulkSubmit = () =>
  useWrite((b: { items: { id: string; rev: number }[]; approverId: string; note?: string }) => api.post<{ submitted: { id: string; rev: number }[]; failed: { id: string; message: string }[] }>(`${R}/submit`, b));
/* ---------- inflation (CPI) update across leases ---------- */
export const useCpiLeases = (enabled: boolean) => useQuery({ queryKey: [...qk.leases.register, "cpi"], queryFn: () => api.get<CpiLease[]>(`${R}/cpi`), enabled });
type CpiResult = { submitted: { id: string; rev: number }[]; failed: { id: string; message: string }[] };
/** Sends the leases in groups of 10 (each is a calculation on the server) and reports progress after each group. */
export const useCpiUpdate = () =>
  useWrite(async (b: { effectiveDate: string; reason: string; approverId: string; items: { id: string; rev: number; newAmount: string }[]; onProgress?: (done: number) => void }) => {
    const out: CpiResult = { submitted: [], failed: [] };
    for (let i = 0; i < b.items.length; i += 10) {
      const r = await api.post<CpiResult>(`${R}/cpi`, { effectiveDate: b.effectiveDate, reason: b.reason, approverId: b.approverId, items: b.items.slice(i, i + 10) });
      out.submitted.push(...r.submitted);
      out.failed.push(...r.failed);
      b.onProgress?.(Math.min(i + 10, b.items.length));
    }
    return out;
  });
export const useDiscardDraft = () => useWrite((id: string) => api.del(P(id, "/draft")));

/* ---------- lease ---------- */
export const useLeaseRaw = (id: string) => useQuery({ queryKey: qk.leases.lease(id), queryFn: () => api.get<LeaseDetailDto>(P(id)), enabled: !!id, retry: (n, e) => !(e instanceof ApiError && e.status < 500) && n < 2 });
export const useLease = (id: string) => {
  const q = useLeaseRaw(id);
  return { ...q, view: q.data ? toDetail(q.data) : undefined };
};
/** IFRS for SMEs: polls briefly after a decision until the recalculated books carry it. */
export const classPending = (d?: LeaseClassification) => !!d && d.framework === "SMES" && !!d.decision
  && (!d.applied || d.applied.class !== d.decision || !d.applied.decided || (d.applied.changeFrom ?? null) !== (d.facts.changeFrom ?? null));
export const useClassification = (id: string) => {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: qk.leases.classification(id), queryFn: () => api.get<LeaseClassification>(P(id, "/classification")), enabled: !!id,
    refetchInterval: (s) => (classPending(s.state.data) ? 3000 : false),
  });
  const pending = classPending(q.data), was = useRef(false);
  useEffect(() => {
    if (was.current && !pending) void qc.invalidateQueries({ queryKey: qk.leases.all }); // the books carry the decision: show the new schedule
    was.current = pending;
  }, [pending, qc]);
  return q;
};
export const useClassify = (id: string) => useWrite((b: { decision: "finance" | "operating" | null; rationale: string; facts: ClassFacts }) => api.put<{ ok: true }>(P(id, "/classification"), b));
export const useSchedule = (id: string, enabled = true) => useQuery({ queryKey: qk.leases.schedule(id), queryFn: () => api.get<ScheduleDto | null>(P(id, "/schedule")), enabled: !!id && enabled });
export const useLeaseAudit = (id: string, enabled = true) => useQuery({ queryKey: qk.leases.audit(id), queryFn: () => api.get<AuditRow[]>(P(id, "/audit")), enabled: !!id && enabled });
export const useDuplicates = (id: string) => useQuery({ queryKey: qk.leases.duplicates(id), queryFn: () => api.get<{ id: string; code: string; name: string }[]>(P(id, "/duplicates")), enabled: !!id });
export const useSuggestedRate = (id: string, start?: string, end?: string) =>
  useQuery({ queryKey: qk.leases.rate(id, start ?? "", end ?? ""), queryFn: () => api.get<RateOut>(`${P(id, "/rate")}?${qs({ start, end })}`), enabled: !!id && !!start && !!end, retry: false });
export const fetchDuplicates = (id: string) => api.get<{ id: string; code: string; name: string }[]>(P(id, "/duplicates"));
export const createLease = (b: { name?: string; assetClass?: string; counterpartyId?: string; location?: string }) => api.post<{ id: string; rev: number; code: string }>(R, b);
export const patchLease = (id: string, b: { rev: number; lease?: Record<string, unknown>; version?: Record<string, unknown> }) => api.patch<{ rev: number }>(P(id), b);
export const calculate = (id: string, rev: number) => api.post<Calc>(P(id, "/calculate"), { rev });
export const rateOverride = (id: string, b: { rev: number; value: string; reason: string }) => api.post<{ rev: number }>(P(id, "/rate-override"), { ...b, source: "override" });
export const submitLease = (id: string, b: { rev: number; approverId: string; note?: string }) => api.post<{ rev: number }>(P(id, "/submit"), b);
export const usePreviewEvent = (id: string) => useMutation({ mutationFn: (b: EventIn) => api.post<EventPreview>(P(id, "/events/preview"), b) });
export const useAddEvent = (id: string) => useWrite((b: EventIn & { approverId: string }) => api.post<{ rev: number }>(P(id, "/events"), b));
export const useUploadDoc = (id: string) => useWrite((v: { file: File; onProgress?: (f: number) => void }) => uploadLeaseDocument<{ id: string; rev: number }>(id, v.file, { onProgress: v.onProgress }));
export const useDeleteDoc = (id: string) => useWrite((docId: string) => api.del<{ rev: number }>(P(id, `/documents/${docId}`)));
export const docUrl = (id: string, docId: string) => api.get<{ url: string }>(P(id, `/documents/${docId}/url`));
export const useDuplicateLease = () =>
  useWrite(async (d: LeaseDetailDto) => {
    const c = await createLease({ name: `${d.name} (copy)`, assetClass: d.assetClass, counterpartyId: d.counterpartyId, location: d.location });
    const v = [...d.versions].sort((a, b) => b.n - a.n)[0];
    if (v?.terms) await patchLease(c.id, { rev: c.rev, version: { terms: v.terms, assessment: v.assessment ?? {} } });
    return c;
  });

/* ---------- setup (approvers, versioned policies) ---------- */
export const useLeasesSetup = () => useQuery({ queryKey: qk.leases.setup, queryFn: () => api.get<Setup>("/api/leases/setup") });
/** The standard the company reports under, in words. */
export const standardName = (s?: Setup) => (s?.book?.framework === "SMES" ? "IFRS for SMEs" : "IFRS 16");
/** Approvers for a maker-checker submit: reviewer/poster/administrator, never yourself. */
export const reviewersOf = (s?: Setup) => (s?.members ?? []).filter((m) => m.id !== s?.meId && ["reviewer", "poster", "administrator"].includes(m.role));
export const memberNameOf = (s?: Setup) => (id?: string | null) => (id ? (s?.members.find((m) => m.id === id)?.name ?? id) : "");
export type Framework = "IFRS16" | "SMES";
export const FRAMEWORK_LABEL: Record<Framework, string> = { IFRS16: "IFRS 16 (full IFRS)", SMES: "IFRS for SMEs (Section 20)" };
export const useSaveEntity = () => useWrite((b: { name: string; bookName: string; currency: string; country?: string; fyStartMonth?: number; framework?: Framework; ifrs18From?: string | null; interestPaidActivity?: "financing" | "operating" }) => api.put<{ ok: true; recalculated: number }>("/api/leases/setup/entity", b));
export const useOpenPeriod = () => useWrite((key: string) => api.post("/api/leases/setup/periods", { key }));
export const useSubmitSetup = () => useWrite(({ kind, ...b }: { kind: "policies" | "curves" | "gl" | "fx"; data: Record<string, unknown>; effectiveFrom: string; reason?: string }) => api.post<{ version: number }>(`/api/leases/setup/${kind}`, b));
export const useSetupDecision = () => useWrite(({ kind, version, ...b }: { kind: string; version: number; approve: boolean; comment?: string }) => api.post(`/api/leases/setup/${kind}/${version}/decision`, b));
export const useLeaseDecision = () => useWrite((b: { id: string; rev: number; approve: boolean; text?: string }) => api.post<{ rev: number }>(P(b.id, "/decision"), b));

/* ---------- close ---------- */
export const usePeriods = (enabled = true) => useQuery({ queryKey: qk.leases.periods, queryFn: () => api.get<Period[]>("/api/leases/close/periods"), enabled });
/** Poll every 3s while journals are generating; SSE leases.close.generated invalidates sooner. */
export const useClose = (period?: string, generating = false) =>
  useQuery({ queryKey: qk.leases.closePeriod(period ?? ""), queryFn: () => api.get<CloseDto>(`/api/leases/close/${period}`), enabled: !!period, select: toClose, refetchInterval: generating ? 3000 : false });
export const useCloseAction = (period: string) =>
  useWrite(({ path, body, token }: { path: string; body?: unknown; token?: string }) => api.post<unknown>(`/api/leases/close/${period}/${path}`, body, token ? withStepUp(token) : undefined));
/** "Run month-end": every step whose checks pass, then the first thing that needs a person (POST /close/:period/run). */
export type RunResult = { state: "generating" | "warning" | "blocked" | "payments" | "approval" | "post" | "lock" | "locked"; step: string | null; errors: string[]; warnings: string[]; completed: string[] };
export const useRunClose = (period: string) => useWrite(() => api.post<RunResult>(`/api/leases/close/${period}/run`, {}));
export const useUploadPayments = (period: string) => useWrite((csv: string) => api.post<{ matched: number; unmatched: number }>(`/api/leases/close/${period}/payments`, { csv }));
export const useResolvePayment = (period: string) =>
  useWrite(({ pid, ...b }: { pid: string; resolution: "accrue" | "event" | "not_lease" | "accepted" | "variable"; note?: string; leaseId?: string }) => api.patch(`/api/leases/close/${period}/payments/${pid}`, b));
export const generated = (period: string) => waitForEvent((e) => e.type === "leases.close.generated" && (!e.data.period || e.data.period === period), 180_000);

/* ---------- journals ---------- */
export const useBatches = () => useQuery({ queryKey: qk.leases.journals, queryFn: () => api.get<BatchSummary[]>("/api/leases/journals") });
export const useBatch = (code?: string | null) => useQuery({ queryKey: qk.leases.journal(code ?? ""), queryFn: () => api.get<Batch>(`/api/leases/journals/${code}`), enabled: !!code, select: toJournal });
export const exportBatch = (code: string) => api.post<{ url: string; fileName: string }>(`/api/leases/journals/${code}/export`);
export const usePostBatch = () => useWrite(({ code, erpRef, token }: { code: string; erpRef: string; token: string }) => api.post(`/api/leases/journals/${code}/post`, { erpRef }, withStepUp(token)));

/* ---------- imports ---------- */
const BUSY_IMPORT = new Set(["uploading", "parsing", "validating", "committing"]);
export const useImports = () => useQuery({ queryKey: qk.leases.imports, queryFn: () => api.get<ImportBatch[]>("/api/leases/imports") });
export const useImportFields = () => useQuery({ queryKey: [...qk.leases.imports, "fields"], queryFn: () => api.get<{ key: string; label: string; required: boolean }[]>("/api/leases/imports/fields"), staleTime: Infinity });
export const useImport = (code: string | null) =>
  useQuery({ queryKey: qk.leases.import(code ?? ""), queryFn: () => api.get<ImportBatch>(`/api/leases/imports/${code}`), enabled: !!code, refetchInterval: (q) => (q.state.data && BUSY_IMPORT.has(q.state.data.status) ? 2500 : false) });
export const importTemplate = () => api.get<{ url: string }>("/api/leases/imports/template");
export const importErrors = (code: string) => api.get<{ url: string }>(`/api/leases/imports/${code}/errors`);
export const useUploadImport = () => useWrite((v: { file: File; onProgress?: (f: number) => void }) => uploadLeasesImport(v.file, { onProgress: v.onProgress }));
export const useSetMapping = (code: string) => useWrite((mapping: Record<string, string>) => api.put(`/api/leases/imports/${code}/mapping`, { mapping }));
export const useImportAction = (code: string) => useWrite((a: "accept-warnings" | "commit" | "retry" | "cancel") => api.post(`/api/leases/imports/${code}/${a}`));
export const useSubmitImport = (code: string) => useWrite((approverId: string) => api.post<{ submitted: number }>(`/api/leases/imports/${code}/submit`, { approverId }));

/* ---------- intake ---------- */
const B = "/api/leases/intake";
export const INTAKE_BUSY = new Set<IntakeBatch["status"]>(["uploading", "processing", "committing"]);
export const useIntakeHistory = () => useQuery({ queryKey: [...qk.leases.intake, "list"], queryFn: () => api.get<IntakeBatch[]>(B) });
export const useIntakeSettings = () => useQuery({ queryKey: [...qk.leases.intake, "settings"], queryFn: () => api.get<IntakeSettings>(`${B}/settings`), retry: false });
export const useIntakeBatch = (code: string | null) =>
  useQuery({
    queryKey: qk.leases.intakeBatch(code ?? ""), queryFn: () => api.get<IntakeBatch>(`${B}/${code}`), enabled: !!code,
    refetchInterval: (q) => (q.state.data && (INTAKE_BUSY.has(q.state.data.status) || q.state.data.items?.some((i) => i.status === "extracting")) ? 2000 : false),
  });
export const intakeTemplate = () => api.get<{ url: string }>(`${B}/template?v=2`);
export const useUploadIntake = () => useWrite((v: { kind: "sheet" | "documents"; files: File[]; onProgress?: (i: number, f: number) => void }) => uploadLeasesIntake(v.kind, v.files, v.onProgress));
export const useSaveIntakeMapping = (code: string) => useWrite((mapping: SheetMapping[]) => api.put<IntakeBatch>(`${B}/${code}/mapping`, { mapping }));
/** Confirm one item: a new lease becomes a draft; a change to an existing lease goes to the reviewer (approverId). */
export const useItemDraft = (code: string) => useWrite((v: { id: string; approverId?: string }) => api.post<{ leaseId: string; waiting?: boolean }>(`${B}/${code}/items/${v.id}/draft`, v.approverId ? { approverId: v.approverId } : {}));
export const usePatchIntakeItem = (code: string) =>
  useWrite((v: { id: string; fields?: Record<string, string | null>; leaseId?: string }) => api.patch<IntakeItem>(`${B}/${code}/items/${v.id}`, { ...(v.fields && { fields: v.fields }), ...(v.leaseId && { leaseId: v.leaseId }) }));
export const useIntakeAction = (code: string) =>
  useWrite((a: { action: "commit" | "cancel"; approverId?: string }) => api.post<IntakeBatch>(`${B}/${code}/${a.action}`, a.approverId ? { approverId: a.approverId } : {}));

/* ---------- inbox ---------- */
const useInboxRaw = (enabled = true) => useQuery({ queryKey: qk.leases.inbox, queryFn: () => api.get<InboxDto>("/api/leases/inbox"), enabled });
export const useInbox = () => useInboxRaw();

/* ---------- reports ---------- */
export const useReportKinds = () => useQuery({ queryKey: [...qk.leases.reports, "kinds"], queryFn: () => api.get<{ kind: ReportKind; label: string; description: string }[]>("/api/leases/reports/kinds"), staleTime: Infinity });
export const useReports = () => useQuery({ queryKey: qk.leases.reports, queryFn: () => api.get<ReportFile[]>("/api/leases/reports") });
export const usePortfolio = (period?: string) => useQuery({ queryKey: qk.leases.portfolio(period ?? ""), queryFn: () => api.get<Portfolio>(`/api/leases/reports/portfolio${period ? `?period=${period}` : ""}`) });
export const useLeaseNotes = (period: string) => useQuery({ queryKey: qk.leases.notes(period), queryFn: () => api.get<LeaseNotes>(`/api/leases/reports/notes?period=${period}`), enabled: !!period });
export const reportUrl = (id: string) => api.get<{ url: string }>(`/api/leases/reports/${id}/download`);
export function useRequestReport() {
  const qc = useQueryClient();
  return useMutation({
    /** Queue the file, race leases.report.ready against a 3s poll of the list, then download. false = still queued (shows in the list later). */
    mutationFn: async (b: { kind: ReportKind; period: string }) => {
      let id = "";
      const ready = waitForEvent((e) => e.type === "leases.report.ready" && e.data.fileId === id, 120_000);
      id = (await api.post<{ queued: true; fileId: string }>("/api/leases/reports", b)).fileId;
      const poll = (async () => {
        for (let i = 0; i < 40; i++) {
          await new Promise((r) => setTimeout(r, 3000));
          if ((await api.get<ReportFile[]>("/api/leases/reports")).some((f) => f.id === id)) return true;
        }
        return false;
      })();
      if (!(await Promise.race([ready, poll]))) return false;
      await openUrl(reportUrl(id));
      return true;
    },
    onSettled: () => qc.invalidateQueries({ queryKey: qk.leases.reports }),
  });
}
