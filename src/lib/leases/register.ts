"use client";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { qk } from "@/lib/query/keys";
import type { LeaseStatus } from "@/types/domain";

/** Money/rates are decimal strings: format with moneyFromDecimal / percentFromDecimal. */
export type RegisterRow = {
  id: string; code: string; name: string; counterparty: string; counterpartyId: string; assetClass: string; assetClassLabel: string;
  entity: string; location: string; start: string | null; end: string | null; liability: string | null; rouAsset: string | null; rate: string | null;
  status: LeaseStatus; exempt: string | null; createdBy: string; createdById: string; updatedAt: string | null; rev: number;
};
export type RegisterFilter = { view: string; q?: string; assetClass?: string; status?: string; savedViewId?: string; page?: number; pageSize?: number };
export type RegisterList = { items: RegisterRow[]; total: number; totalLiability: string; counts: Record<string, number> };
export type Comment = { by?: string; byName?: string; at?: string; text?: string; field?: string | null };
export type Version = {
  id: string; n: number; status: "draft" | "in_review" | "approved" | "returned"; event: string; effectiveDate: string; reason: string;
  terms: Record<string, unknown> | null; assessment: Record<string, unknown> | null; rate: { value?: string; source?: string; reason?: string } | null;
  createdBy: string; createdAt: string | null; submittedBy: string | null; submittedAt: string | null; approverId: string | null;
  decidedBy: string | null; decidedAt: string | null; comments: Comment[];
  calculated?: { at: string | null; liability?: string | null; rou?: string | null; checksOk?: boolean } | null;
};
export type LeaseDoc = { id: string; name: string; size: number; sha256: string; kind: string; contentType: string; uploadedBy: string; uploadedAt: string | null; versionN: number | null };
export type LeaseDetail = {
  id: string; code: string; name: string; assetClass: string; assetClassLabel: string; counterpartyId: string; counterparty: string; entityId: string;
  location: string; currency: string; ownerId: string; costCentre: string | null; contractTotal: string | null; signatureDate: string | null; contractEndDate: string | null;
  status: LeaseStatus; exempt: boolean; versions: Version[]; docs: LeaseDoc[]; wizardStep: number | string | null; createdAt: string | null; updatedAt: string | null; rev: number;
  importBatchId: string | null; verificationFailed: boolean;
  /** Set on drafts created from lease intake (contract or sheet): where each prefilled field came from. */
  intakeSource?: { batch: string; item: string; fields: Record<string, { source: string; page?: number; quote?: string }> } | null;
};
export type ScheduleRow = { month: string; periodEnd?: string; liabOpening: string; interest: string; payments: string; liabClosing: string; depreciation: string; rouClosing: string; hasEvent?: boolean };
export type JournalLine = { date: string; memo: string; kind: string; account: string; debit: string; credit: string };
export type Schedule = { exempt: boolean | null; engineVersion: string | null; computedAt: string | null; monthly: ScheduleRow[]; annual: ScheduleRow[]; journals: JournalLine[] };
export type AuditRow = { at: string; actorId: string | null; actor: string; initials: string; action: string; object: string; service: "Leases" };
export type Calc = { rev: number; versionId: string; liability: string | null; rou: string | null; checksOk: boolean; computation: Record<string, unknown> | null };
export type EventIn = { rev: number; event: "index" | "term" | "modification" | "termination"; effectiveDate: string; reason?: string; newAmount?: string; newEndDate?: string; rate?: Record<string, unknown>; scopeDecrease?: string; terminationPenalty?: string };
export type EventPreview = { ok: boolean; segment: Record<string, unknown> | null; journals: Record<string, unknown>[] };

const qs = (f: RegisterFilter) => new URLSearchParams(Object.entries(f).filter(([, v]) => v).map(([k, v]) => [k, String(v)])).toString();

export const useRegister = (f: RegisterFilter) =>
  useQuery({ queryKey: [...qk.leases.register, "list", f], queryFn: () => api.get<RegisterList>(`/api/leases/register?${qs(f)}`), placeholderData: keepPreviousData });
/** The whole filtered register (no page), for CSV export. */
export const fetchRegister = (f: RegisterFilter) => api.get<RegisterList>(`/api/leases/register?${qs({ ...f, page: undefined })}`);
export const useSavedViews = () => useQuery({ queryKey: qk.leases.views, queryFn: () => api.get<{ id: string; name: string; query: string; shared: boolean; mine: boolean }[]>("/api/leases/register/views") });
export const useCounterparties = () => useQuery({ queryKey: qk.leases.counterparties, queryFn: () => api.get<{ id: string; name: string; vendorRef: string | null }[]>("/api/leases/register/counterparties") });
export const useLease = (id: string) => useQuery({ queryKey: qk.leases.lease(id), queryFn: () => api.get<LeaseDetail>(`/api/leases/register/${id}`), enabled: !!id });
export const useSchedule = (id: string) => useQuery({ queryKey: qk.leases.schedule(id), queryFn: () => api.get<Schedule>(`/api/leases/register/${id}/schedule`), enabled: !!id });
export const useLeaseAudit = (id: string) => useQuery({ queryKey: qk.leases.audit(id), queryFn: () => api.get<AuditRow[]>(`/api/leases/register/${id}/audit`), enabled: !!id });
export const useDuplicates = (id: string) => useQuery({ queryKey: qk.leases.duplicates(id), queryFn: () => api.get<{ id: string; code: string; name: string }[]>(`/api/leases/register/${id}/duplicates`), enabled: !!id });
export const useSuggestedRate = (id: string, start?: string, end?: string) =>
  useQuery({ queryKey: qk.leases.rate(id, start ?? "", end ?? ""), queryFn: () => api.get<{ value: string; source: "curve"; curveVersion: number | null; termYears: number }>(`/api/leases/register/${id}/rate?start=${start}&end=${end}`), enabled: !!id && !!start && !!end });

/** Every lease write: invalidate the lease, the register and the inbox. */
function useLeaseWrite<V, R>(fn: (v: V) => Promise<R>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: qk.leases.all }) });
}
const P = (id: string, s = "") => `/api/leases/register/${id}${s}`;

export const useSaveView = () => useLeaseWrite((b: { name: string; query: string; shared: boolean }) => api.post<{ id: string }>("/api/leases/register/views", b));
export const useDeleteView = () => useLeaseWrite((id: string) => api.del(`/api/leases/register/views/${id}`));
export const useAddCounterparty = () => useLeaseWrite((b: { name: string; vendorRef?: string }) => api.post<{ id: string }>("/api/leases/register/counterparties", b));
export const useCreateLease = () => useLeaseWrite((b: { name?: string; assetClass?: string; counterpartyId?: string; location?: string }) => api.post<{ id: string; rev: number; code: string }>("/api/leases/register", b));
export const usePatchLease = (id: string) => useLeaseWrite((b: { rev: number; lease?: Record<string, unknown>; version?: Record<string, unknown> }) => api.patch<{ rev: number }>(P(id), b));
export const useDiscardDraft = (id: string) => useLeaseWrite(() => api.del(P(id, "/draft")));
export const useCalculate = (id: string) => useLeaseWrite((rev: number) => api.post<Calc>(P(id, "/calculate"), { rev }));
export const useRateOverride = (id: string) => useLeaseWrite((b: { rev: number; value: string; source?: "override" | "implicit"; reason: string }) => api.post<{ rev: number }>(P(id, "/rate-override"), b));
export const useSubmitLease = () => useLeaseWrite((b: { id: string; rev: number; approverId: string; note?: string }) => api.post<{ rev: number }>(P(b.id, "/submit"), b));
export const useBulkSubmit = () =>
  useLeaseWrite((b: { items: { id: string; rev: number }[]; approverId: string; note?: string }) => api.post<{ submitted: { id: string; rev: number }[]; failed: { id: string; message: string }[] }>("/api/leases/register/submit", b));
export const useWithdraw = (id: string) => useLeaseWrite((rev: number) => api.post<{ rev: number }>(P(id, "/withdraw"), { rev }));
export const useLeaseDecision = () => useLeaseWrite((b: { id: string; rev: number; approve: boolean; text?: string; field?: string | null }) => api.post<{ rev: number }>(P(b.id, "/decision"), b));
export const usePreviewEvent = (id: string) => useMutation({ mutationFn: (b: EventIn) => api.post<EventPreview>(P(id, "/events/preview"), b) });
export const useAddEvent = (id: string) => useLeaseWrite((b: EventIn & { approverId: string }) => api.post<{ rev: number }>(P(id, "/events"), b));
export const useDeleteDoc = (id: string) => useLeaseWrite((docId: string) => api.del<{ rev: number }>(P(id, `/documents/${docId}`)));
export const docUrl = (id: string, docId: string) => api.get<{ url: string }>(P(id, `/documents/${docId}/url`));

export { pctToRatio } from "./pct";
