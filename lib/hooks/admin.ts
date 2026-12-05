"use client";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, withStepUp } from "@/lib/api/client";
import { qk } from "@/lib/query/keys";
import {
  sortMembers, toAuditRow, toProducts,
  type AuditPageDto, type CurrentWorkspaceDto, type EclRole, type EntitlementDto, type ExportQueuedDto, type InvitedDto, type SeatsDto, type LeasesRole, type MemberDto, type PlanDto, type ProfileInput, type SecurityDto,
} from "@/lib/app/adapters/admin";

// Reads
export const useMembers = () => useQuery({ queryKey: qk.members, queryFn: () => api.get<MemberDto[]>("/api/members"), select: sortMembers });
export const useWorkspaceSecurity = () => useQuery({ queryKey: qk.workspace.security, queryFn: () => api.get<SecurityDto>("/api/workspaces/current/security"), retry: false });
export const useCurrentWorkspace = () => useQuery({ queryKey: qk.workspace.current, queryFn: () => api.get<CurrentWorkspaceDto>("/api/workspaces/current") });
export const useProducts = () => useQuery({ queryKey: qk.entitlements, queryFn: () => api.get<EntitlementDto[]>("/api/entitlements"), select: toProducts });
/** G10: seat counts (members.view). */
export const useSeats = () => useQuery({ queryKey: [...qk.entitlements, "seats"], queryFn: () => api.get<SeatsDto>("/api/entitlements/seats"), retry: false });
export const usePlans = () => useQuery({ queryKey: [...qk.catalog, "plans"], queryFn: () => api.get<PlanDto[]>("/api/catalog/plans"), staleTime: 3_600_000 });

export type AuditFilter = { service?: string; q?: string; from?: string; to?: string };
export const useAudit = (f: AuditFilter) =>
  useInfiniteQuery({
    queryKey: qk.auditList(f),
    initialPageParam: "",
    queryFn: ({ pageParam }) => {
      const p = new URLSearchParams({ limit: "50" });
      if (pageParam) p.set("before", pageParam);
      if (f.service) p.set("service", f.service);
      if (f.q) p.set("q", f.q);
      if (f.from) p.set("from", f.from);
      if (f.to) p.set("to", f.to);
      return api.get<AuditPageDto>(`/api/audit?${p}`);
    },
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    select: (d) => ({ rows: d.pages.flatMap((p) => p.items.map(toAuditRow)), total: d.pages[0]?.total ?? 0 }),
  });
export const useVerifyAudit = () => useMutation({ mutationFn: () => api.post<{ ok: boolean; brokenAt: number | null }>("/api/audit/verify") });

// Member writes: refresh the list and the hub attention feed.
function useMemberWrite<V, R>(fn: (v: V) => Promise<R>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => { qc.invalidateQueries({ queryKey: qk.members }); qc.invalidateQueries({ queryKey: qk.workspace.all }); qc.invalidateQueries({ queryKey: qk.audit }); qc.invalidateQueries({ queryKey: qk.entitlements }); } });
}
export const useSetServiceRole = () => useMemberWrite(({ id, service, role }: { id: string; service: "ecl" | "leases"; role: string }) => api.patch(`/api/members/${id}/service-role`, { service, role }));
export const useSetWorkspaceRole = () => useMemberWrite(({ id, role }: { id: string; role: "admin" | "member" }) => api.patch(`/api/members/${id}/workspace-role`, { role }));
export const useSetMemberStatus = () => useMemberWrite(({ id, status }: { id: string; status: "active" | "disabled" }) => api.patch(`/api/members/${id}/status`, { status }));
export const useRemindMfa = () => useMemberWrite((membershipIds: string[]) => api.post<{ sent: number }>("/api/members/remind-mfa", { membershipIds }));
export type InviteInput = { emails: string[]; workspaceRole: "admin" | "member"; roles: { ecl: EclRole; leases: LeasesRole }; message?: string };
export const useInviteMembers = () => useMemberWrite((b: InviteInput) => api.post<InvitedDto>("/api/members/invites", b));
export const useRemoveMember = () => useMemberWrite((id: string) => api.del(`/api/members/${id}`));
export const useResetMemberMfa = () => useMemberWrite(({ id, token }: { id: string; token: string }) => api.post<{ ok: boolean }>(`/api/members/${id}/reset-mfa`, undefined, withStepUp(token)));
// Invite rows carry `inv:<id>`; the server strips the prefix.
export const useResendInvite = () => useMemberWrite((id: string) => api.post(`/api/members/invites/${id}/resend`));
export const useRevokeInvite = () => useMemberWrite((id: string) => api.del(`/api/members/invites/${id}`));

// Workspace writes: the name/logo show in the shell, so refresh the session too.
function useWsWrite<V, R>(fn: (v: V) => Promise<R>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => { qc.invalidateQueries({ queryKey: qk.workspace.all }); qc.invalidateQueries({ queryKey: qk.session }); qc.invalidateQueries({ queryKey: qk.workspaces }); qc.invalidateQueries({ queryKey: qk.members }); } });
}
export const useUpdateWorkspaceProfile = () => useWsWrite((b: ProfileInput) => api.patch<CurrentWorkspaceDto>("/api/workspaces/current/profile", b));
export const useSetLogo = () => useWsWrite((logo: string | null) => api.put<{ logo: string | null }>("/api/workspaces/current/logo", { logo }));
export const useUpdateSecurity = () => useWsWrite((b: Partial<Omit<SecurityDto["policy"], "withoutMfa">>) => api.patch<SecurityDto>("/api/workspaces/current/security", b));
export const useTransferOwnership = () => useWsWrite(({ membershipId, token }: { membershipId: string; token: string }) => api.post("/api/workspaces/current/transfer-ownership", { membershipId }, withStepUp(token)));
export const useRequestExport = () => useMutation({ mutationFn: (token: string) => api.post<ExportQueuedDto>("/api/workspaces/current/export", undefined, withStepUp(token)) });
export const useCloseWorkspace = () => useWsWrite(({ close, confirmName, token }: { close: boolean; confirmName?: string; token: string }) => api.post<{ purgeOn: string }>("/api/workspaces/current/closing", { close, confirmName }, withStepUp(token)));

/** "Add seats / more runs": no billing backend (plan §6 B1), so it files a capacity request for the account manager. */
export const useMoreCapacity = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (b: { option: "plus20" | "plus50" | "suite"; note?: string }) => api.post<{ ref: string }>("/api/access-requests/more-capacity", b), onSuccess: () => qc.invalidateQueries({ queryKey: qk.requests }) });
};
