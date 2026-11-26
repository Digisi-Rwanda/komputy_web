"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { qk } from "@/lib/query/keys";

export type SetupStatus = "approved" | "pending" | "draft" | "not-started";
export type SetupVersion = { kind: string; version: number; effectiveFrom: string; status: string; reason: string; createdBy: string; createdAt: string | null; approvedBy: string | null; approvedAt: string | null } & Record<string, unknown>;
export type SetupMember = { id: string; name: string; initials: string; role: string; title: string };
export type Setup = {
  status: { entity: boolean; periods: boolean; policy: boolean; rates: boolean; gl: boolean };
  steps: { id: string; label: string; status: SetupStatus }[];
  entity: { id: string; name: string; currency: string; country: string; fyStartMonth: number } | null;
  book: { id: string; entityId: string; name: string; framework: string; standardVersion: string } | null;
  periods: { key: string; status: string; lockedBy: string | null; lockedAt: string | null; reopenLog: unknown }[];
  policies: SetupVersion[]; curves: SetupVersion[]; gl: SetupVersion[]; members: SetupMember[]; meId: string; role: string;
};

export const useLeasesSetup = () => useQuery({ queryKey: qk.leases.setup, queryFn: () => api.get<Setup>("/api/leases/setup") });
/** Approvers for a maker-checker submit: reviewer/poster/administrator, never yourself. */
export const reviewersOf = (s?: Setup) => (s?.members ?? []).filter((m) => m.id !== s?.meId && ["reviewer", "poster", "administrator"].includes(m.role));
export const memberNameOf = (s?: Setup) => (id?: string | null) => s?.members.find((m) => m.id === id)?.name ?? id ?? "Someone";

function useSetupWrite<V, R>(fn: (v: V) => Promise<R>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: qk.leases.all }) });
}
export const useSaveEntity = () => useSetupWrite((b: { name: string; bookName: string; currency: string; country?: string; fyStartMonth?: number }) => api.put("/api/leases/setup/entity", b));
export const useOpenPeriod = () => useSetupWrite((key: string) => api.post("/api/leases/setup/periods", { key }));
export const useSubmitSetup = () => useSetupWrite(({ kind, ...b }: { kind: "policies" | "curves" | "gl"; data: Record<string, unknown>; effectiveFrom: string; reason?: string }) => api.post<{ version: number }>(`/api/leases/setup/${kind}`, b));
export const useSetupDecision = () => useSetupWrite(({ kind, version, ...b }: { kind: string; version: number; approve: boolean; comment?: string }) => api.post(`/api/leases/setup/${kind}/${version}/decision`, b));
