"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, withStepUp } from "@/lib/api/client";
import { qk } from "@/lib/query/keys";
import type { Attention, CurrentWorkspace, Mine, Services, WorkspaceSecurity } from "./types";

export const useMyWorkspaces = () => useQuery({ queryKey: qk.workspaces, queryFn: () => api.get<Mine>("/api/workspaces") });
export const useCurrentWorkspace = () => useQuery({ queryKey: qk.workspace.current, queryFn: () => api.get<CurrentWorkspace>("/api/workspaces/current") });
export const useAttention = () => useQuery({ queryKey: qk.workspace.attention, queryFn: () => api.get<Attention[]>("/api/workspaces/current/attention") });
export const useWorkspaceSecurity = () => useQuery({ queryKey: qk.workspace.security, queryFn: () => api.get<WorkspaceSecurity>("/api/workspaces/current/security") });
export const useServices = () => useQuery({ queryKey: qk.workspace.services, queryFn: () => api.get<Services>("/api/entitlements/services") });

function useWsWrite<V, R>(fn: (v: V) => Promise<R>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => { qc.invalidateQueries({ queryKey: qk.workspace.all }); qc.invalidateQueries({ queryKey: qk.session }); qc.invalidateQueries({ queryKey: qk.workspaces }); } });
}
export type WsProfileInput = { name: string; legalName: string; country: string; currency: string; fiscalYearEnd: string; cadence: string };
export const useUpdateWorkspaceProfile = () => useWsWrite((b: WsProfileInput) => api.patch<CurrentWorkspace>("/api/workspaces/current/profile", b));
export const useSetLogo = () => useWsWrite((logo: string | null) => api.put<{ logo: string | null }>("/api/workspaces/current/logo", { logo }));
export const useUpdateSecurity = () => useWsWrite((b: Partial<Omit<WorkspaceSecurity["policy"], "withoutMfa">>) => api.patch<WorkspaceSecurity>("/api/workspaces/current/security", b));
export const useTransferOwnership = () => useWsWrite(({ membershipId, token }: { membershipId: string; token: string }) => api.post("/api/workspaces/current/transfer-ownership", { membershipId }, withStepUp(token)));
export const useCloseWorkspace = () => useWsWrite(({ close, confirmName, token }: { close: boolean; confirmName?: string; token: string }) => api.post<{ purgeOn: string }>("/api/workspaces/current/closing", { close, confirmName }, withStepUp(token)));
export const useLeaveWorkspace = () => useWsWrite((id: string) => api.post(`/api/workspaces/${id}/leave`));
export const useCreateWorkspace = () => useWsWrite((b: { company: string; country: string; service: "ecl" | "leases" }) => api.post<{ id: string; next: string }>("/api/workspaces", b));
export const useSupportDecision = () => useWsWrite(({ id, action, note }: { id: string; action: "approve" | "deny" | "end"; note?: string }) => api.post<{ status: string }>(`/api/support-sessions/${id}/${action}`, { note }));
