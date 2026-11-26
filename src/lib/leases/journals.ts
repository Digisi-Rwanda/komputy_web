"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { qk } from "@/lib/query/keys";

export type BatchSummary = {
  id: string; code: string; period: string; type: string; status: string; lines: number; total: string; erpRef: string | null; createdBy: string; createdAt: string | null;
  approvedBy: string | null; approvedAt: string | null; exportedAt: string | null; postedBy: string | null; postedAt: string | null; reversalOf: string | null; reversedBy: string | null;
};
export type Batch = BatchSummary & { accounts: { account: string; glAccount: string; label: string; debit: string; credit: string }[] };

export const useBatches = () => useQuery({ queryKey: qk.leases.journals, queryFn: () => api.get<BatchSummary[]>("/api/leases/journals") });
export const useBatch = (code?: string) => useQuery({ queryKey: qk.leases.journal(code ?? ""), queryFn: () => api.get<Batch>(`/api/leases/journals/${code}`), enabled: !!code });
export const exportBatch = (code: string) => api.post<{ url: string; fileName: string }>(`/api/leases/journals/${code}/export`);
export function usePostBatch() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: ({ code, erpRef }: { code: string; erpRef: string }) => api.post(`/api/leases/journals/${code}/post`, { erpRef }), onSuccess: () => qc.invalidateQueries({ queryKey: qk.leases.all }) });
}
