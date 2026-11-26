"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { qk } from "@/lib/query/keys";
import type { AccessRequest } from "./types";

export const useAccessRequests = () => useQuery({ queryKey: qk.requests, queryFn: () => api.get<AccessRequest[]>("/api/access-requests") });

/** Locked page: admin names for the ask-admin picker + this person's / workspace's open request for the service. */
export const useLockedState = (service: string) => useQuery({ queryKey: [...qk.requests, "locked", service], queryFn: () => api.get<{ admins: { id: string; name: string }[]; pending: { ref: string; at: string } | null }>(`/api/access-requests/locked/${service}`) });

function useReqWrite<V, R>(fn: (v: V) => Promise<R>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => { qc.invalidateQueries({ queryKey: qk.requests }); qc.invalidateQueries({ queryKey: qk.workspace.all }); qc.invalidateQueries({ queryKey: qk.members }); qc.invalidateQueries({ queryKey: qk.session }); } });
}
export const useDecideRequest = () => useReqWrite(({ id, decision, reply }: { id: string; decision: "approved" | "declined" | "forwarded"; reply?: string }) => api.post(`/api/access-requests/${id}/decision`, { decision, reply }));
export const useAskAdmin = () => useReqWrite((b: { service: string; note?: string; adminId?: string }) => api.post<{ ref: string; to?: string }>("/api/access-requests/ask-admin", b));
export const useStartTrial = () => useReqWrite((b: { service: string; ack: boolean }) => api.post<{ ref: string }>("/api/access-requests/trial", b));
export const useMoreCapacity = () => useReqWrite((b: { option: string; note?: string }) => api.post<{ ref: string }>("/api/access-requests/more-capacity", b));
export type ServiceRequest = { kind: "capacity" | "access" | "extend" | "waitlist"; service: "ecl" | "leases" | "credit-score" | "ifrs17"; need?: string; amount?: number; note?: string };
export const useRequestService = () => useReqWrite((b: ServiceRequest) => api.post<{ ref: string }>("/api/access-requests/service", b));
