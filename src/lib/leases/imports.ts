"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { uploadLeasesImport } from "@/lib/api/upload";
import { qk } from "@/lib/query/keys";

export type ImportIssue = { severity: "error" | "warning"; column?: string | null; message: string };
export type ImportRow = { row: number; ref: string; name: string; values: Record<string, unknown>; issues: ImportIssue[]; action: string; leaseId: string | null; outcome: string | null; outcomeMessage: string | null };
export type ImportBatch = {
  id: string; fileName: string; sha256: string; size: number; status: string; progress: number; headers: string[]; mapping: Record<string, string>;
  warningsAccepted: boolean; createdBy: string; createdByName: string; createdAt: string | null; committedBy: string | null; committedAt: string | null; templateVersion: string;
  rowCount: number; errors: number; warnings: number; rows?: ImportRow[];
};

export const useImports = () => useQuery({ queryKey: qk.leases.imports, queryFn: () => api.get<ImportBatch[]>("/api/leases/imports") });
export const useImportFields = () => useQuery({ queryKey: [...qk.leases.imports, "fields"], queryFn: () => api.get<{ key: string; label: string; required: boolean }[]>("/api/leases/imports/fields"), staleTime: Infinity });
export const useImport = (code: string | null) => useQuery({ queryKey: qk.leases.import(code ?? ""), queryFn: () => api.get<ImportBatch>(`/api/leases/imports/${code}`), enabled: !!code });
export const importTemplate = () => api.get<{ url: string; fileName: string }>("/api/leases/imports/template");
export const importErrors = (code: string) => api.get<{ url: string; fileName: string }>(`/api/leases/imports/${code}/errors`);

function useImportWrite<V, R>(fn: (v: V) => Promise<R>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: qk.leases.all }) });
}
export const useUploadImport = () => useImportWrite((v: { file: File; onProgress?: (f: number) => void }) => uploadLeasesImport(v.file, { onProgress: v.onProgress }));
export const useSetMapping = (code: string) => useImportWrite((mapping: Record<string, string>) => api.put(`/api/leases/imports/${code}/mapping`, { mapping }));
export const useImportAction = (code: string) => useImportWrite((a: "accept-warnings" | "commit" | "retry" | "cancel") => api.post(`/api/leases/imports/${code}/${a}`));
export const useSubmitImport = (code: string) => useImportWrite((approverId: string) => api.post<{ submitted: number }>(`/api/leases/imports/${code}/submit`, { approverId }));
