"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { qk } from "@/lib/query/keys";
import { useSession } from "@/lib/auth/session";
import { toast } from "@/components/app/molecules/Toast";

type Ref = { ref: string; to?: string };
export type LockedInfo = { admins: { id: string; name: string }[]; pending: { ref: string; at: string } | null };
const fail = (e: Error) => toast(e.message || "Couldn't send the request. Try again.");

/** Who can grant access, and whether I already asked. */
export function useLockedInfo(service: string) {
  return useQuery({ queryKey: [...qk.requests, "locked", service], queryFn: () => api.get<LockedInfo>(`/api/access-requests/locked/${service}`), retry: false });
}

export function useAskAdmin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (b: { service: string; note?: string; adminId?: string }) => api.post<Ref>("/api/access-requests/ask-admin", b),
    onSuccess: (r) => (toast(`Request ${r.ref} sent${r.to ? ` to ${r.to}` : ""}`), qc.invalidateQueries({ queryKey: qk.requests })),
    onError: fail,
  });
}

export function useStartTrial() {
  const qc = useQueryClient();
  const s = useSession();
  return useMutation({
    mutationFn: (service: string) => api.post<Ref>("/api/access-requests/trial", { service, ack: true }),
    onSuccess: async () => {
      toast("Your 14-day trial has started");
      await Promise.all([qc.invalidateQueries({ queryKey: qk.requests }), s.signIn()]); // session carries the entitlement
    },
    onError: fail,
  });
}

/** Coming-soon products: join the waitlist with my email. */
export function useWaitlist() {
  const { user } = useSession();
  return useMutation({
    mutationFn: (service: string) => api.post<{ email: string }>("/api/access-requests/public/waitlist", { email: user.email, service }),
    onSuccess: (r) => toast(`You're on the waitlist. We'll write to ${r.email}.`),
    onError: fail,
  });
}

/** Admins ask Komputy directly (full access, capacity, trial extension). */
export function useRequestService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (b: { kind: "capacity" | "access" | "extend" | "waitlist"; service: string; note?: string; amount?: number; need?: string }) => api.post<Ref>("/api/access-requests/service", b),
    onSuccess: (r) => (toast(`Request ${r.ref} sent to the Komputy team`), qc.invalidateQueries({ queryKey: qk.requests })),
    onError: fail,
  });
}

/** Admin inbox of access requests (GET /api/access-requests, requests.decide). */
export type AccessRequestDto = { id: string; who: string; initials: string; title: string; meta: string; age: string; kind: "grant" | "role" | "service"; status: "open" | "approved" | "declined" | "forwarded"; note?: string; current: string; requested: string };
export function useAccessRequests() {
  return useQuery({ queryKey: qk.requests, queryFn: () => api.get<AccessRequestDto[]>("/api/access-requests"), retry: false });
}
export function useDecideRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...b }: { id: string; decision: "approved" | "declined" | "forwarded"; reply?: string }) => api.post(`/api/access-requests/${id}/decision`, b),
    // A grant changes members, entitlements and the session's services.
    onSuccess: () => { for (const queryKey of [qk.requests, qk.members, qk.workspace.all, qk.session]) void qc.invalidateQueries({ queryKey }); },
    onError: fail,
  });
}
