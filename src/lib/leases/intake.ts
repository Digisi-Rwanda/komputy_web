"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { uploadLeasesIntake } from "@/lib/api/upload";
import { qk } from "@/lib/query/keys";

// Contract: LEASE_INTAKE_API.md (do not diverge).
export type FieldValue = { value: string | null; source: "sheet" | "ai" | "form" | "user"; page?: number; quote?: string; confidence?: "high" | "medium" | "low" };
export type IntakeIssue = { field: string; level: "error" | "warning"; message: string };
export type ArrayKey = "payments" | "options" | "components";
export type IntakeItem = {
  id: string; ref: string; name: string;
  status: "extracting" | "ready" | "needs_review" | "error" | "approved" | "created";
  documentId: string | null; fileName: string | null;
  fields: Record<string, FieldValue>;
  arrays: Record<ArrayKey, Record<string, FieldValue>[]>;
  issues: IntakeIssue[]; leaseId: string | null; message?: string;
};
export type SheetRole = "leases" | "payments" | "options" | "components" | "documents" | "ignore";
export type SheetMapping = { sheet: string; role: SheetRole; columns: Record<string, string | null>; samples?: Record<string, string[]> };
export type IntakeBatch = {
  code: string; kind: "sheet" | "documents"; status: "uploading" | "processing" | "review" | "committing" | "done" | "failed" | "cancelled";
  progress: number; total: number; createdAt: string; createdBy: string; fileNames: string[];
  counts: { ready: number; needs_review: number; error: number; approved: number; created: number };
  mapping?: SheetMapping[]; preset?: string | null; items?: IntakeItem[];
};
export type IntakeSettings = { aiEnabled: boolean; model: "opus" | "sonnet"; configured: boolean };
export type IntakeField = { key: string; label: string; group: string; required: boolean; kind: "text" | "date" | "money" | "pct" | "enum" | "bool"; options?: string[] };

const B = "/api/leases/intake";
export const BUSY = new Set<IntakeBatch["status"]>(["uploading", "processing", "committing"]);

export const useIntakeHistory = () => useQuery({ queryKey: [...qk.leases.intake, "list"], queryFn: () => api.get<IntakeBatch[]>(B) });
export const useIntakeSettings = () => useQuery({ queryKey: [...qk.leases.intake, "settings"], queryFn: () => api.get<IntakeSettings>(`${B}/settings`), retry: false });
export const useIntakeFields = () => useQuery({ queryKey: [...qk.leases.intake, "fields"], queryFn: () => api.get<IntakeField[]>(`${B}/fields`), staleTime: Infinity, retry: false });
export const useIntakePresets = () => useQuery({ queryKey: [...qk.leases.intake, "presets"], queryFn: () => api.get<{ id: string; label: string; description: string }[]>(`${B}/presets`), staleTime: Infinity, retry: false });
/** Realtime `leases.intake` invalidates qk.leases.all; poll every 2s while the batch is busy as the fallback. */
export const useIntakeBatch = (code: string | null) =>
  useQuery({
    queryKey: qk.leases.intakeBatch(code ?? ""), queryFn: () => api.get<IntakeBatch>(`${B}/${code}`), enabled: !!code,
    refetchInterval: (q) => (q.state.data && (BUSY.has(q.state.data.status) || q.state.data.items?.some((i) => i.status === "extracting")) ? 2000 : false),
  });
/** shortcut: preview URL endpoint is not in the contract yet; 404 renders "preview unavailable". Upgrade once the server exposes one. */
export const useItemFile = (code: string, id: string, enabled: boolean) =>
  useQuery({ queryKey: [...qk.leases.intakeBatch(code), id, "file"], queryFn: () => api.get<{ url: string; contentType?: string }>(`${B}/${code}/items/${id}/file`), enabled, retry: false, staleTime: 5 * 60_000 });

export const intakeDownload = (what: "template" | "summary-form") => api.get<{ url: string; fileName: string }>(`${B}/${what === "template" ? "template?v=2" : "summary-form"}`);

function useIntakeWrite<V, R>(fn: (v: V) => Promise<R>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: qk.leases.all }) });
}
export const useUploadIntake = () =>
  useIntakeWrite((v: { kind: "sheet" | "documents"; files: File[]; onProgress?: (i: number, f: number) => void }) => uploadLeasesIntake(v.kind, v.files, v.onProgress));
export const useSaveSettings = () => useIntakeWrite((b: Partial<Omit<IntakeSettings, "configured">>) => api.put<IntakeSettings>(`${B}/settings`, b));
export const useSaveMapping = (code: string) => useIntakeWrite((b: { mapping: SheetMapping[]; preset?: string | null; saveAs?: string }) => api.put<IntakeBatch>(`${B}/${code}/mapping`, b));
export const usePatchItem = (code: string) =>
  useIntakeWrite((b: { id: string; fields?: Record<string, string | null>; arrays?: Partial<Record<ArrayKey, Record<string, string | null>[]>> }) =>
    api.patch<IntakeItem>(`${B}/${code}/items/${b.id}`, { fields: b.fields, arrays: b.arrays }));
export const useApproveItem = (code: string) => useIntakeWrite((id: string) => api.post<IntakeItem>(`${B}/${code}/items/${id}/approve`));
export const useItemDraft = (code: string) => useIntakeWrite((id: string) => api.post<{ leaseId: string }>(`${B}/${code}/items/${id}/draft`));
export const useBatchAction = (code: string) => useIntakeWrite((a: "approve-ready" | "commit" | "cancel") => api.post<IntakeBatch>(`${B}/${code}/${a}`));
