"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { qk } from "@/lib/query/keys";

export type StepStatus = "done" | "warning" | "todo" | "locked";
export type Period = { key: string; status: string; lockedBy: string | null; lockedAt: string | null; reopenLog: unknown; closeStarted: boolean; batchCode: string | null };
export type Payment = { id: string; date: string; vendor: string; amount: string; reference: string; leaseId: string | null; leaseCode: string | null; expected: string | null; match: string; resolution: string | null; resolutionNote: string | null; resolvedBy: string | null };
export type Close = {
  period: string; periodStatus: string; started: boolean; startedBy: string | null; startedAt: string | null;
  steps: { id: string; status: StepStatus; doneBy?: string | null; doneAt?: string | null; note?: string | null }[];
  batchId: string | null; batchCode: string | null; batchStatus: string | null; payments: Payment[];
  issues: Record<string, { errors: string[]; warnings: string[] }>; reconciliations: { id: string; label: string; books: string; gl: string; ok: boolean; diff: string }[]; sourceChecksum: string;
};

export const usePeriods = () => useQuery({ queryKey: qk.leases.periods, queryFn: () => api.get<Period[]>("/api/leases/close/periods") });
/** The period being closed: the first open one, else the latest. */
export const currentPeriod = (ps?: Period[]) => ps?.find((p) => p.status === "open")?.key ?? ps?.at(-1)?.key;
export const useClose = (period?: string) => useQuery({ queryKey: qk.leases.closePeriod(period ?? ""), queryFn: () => api.get<Close>(`/api/leases/close/${period}`), enabled: !!period });

export function useCloseAction(period: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ path, body }: { path: string; body?: unknown }) => api.post<unknown>(`/api/leases/close/${period}/${path}`, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.leases.all }),
  });
}
export function useResolvePayment(period: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ pid, ...b }: { pid: string; resolution: "accrue" | "event" | "not_lease" | "accepted"; note?: string }) => api.patch(`/api/leases/close/${period}/payments/${pid}`, b),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.leases.close }),
  });
}
