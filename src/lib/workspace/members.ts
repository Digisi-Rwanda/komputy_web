"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { qk } from "@/lib/query/keys";
import type { EclRole, LeasesRole } from "@/types/domain";

// Reads come from useSession().members (qk.members). Every write refreshes it.
function useMemberWrite<V, R>(fn: (v: V) => Promise<R>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => { qc.invalidateQueries({ queryKey: qk.members }); qc.invalidateQueries({ queryKey: qk.workspace.attention }); } });
}
export const useSetServiceRole = () => useMemberWrite(({ id, service, role }: { id: string; service: "ecl" | "leases"; role: string }) => api.patch(`/api/members/${id}/service-role`, { service, role }));
export const useSetWorkspaceRole = () => useMemberWrite(({ id, role }: { id: string; role: "admin" | "member" }) => api.patch(`/api/members/${id}/workspace-role`, { role }));
export const useSetMemberStatus = () => useMemberWrite(({ id, status }: { id: string; status: "active" | "disabled" }) => api.patch(`/api/members/${id}/status`, { status }));
export const useRemoveMember = () => useMemberWrite((id: string) => api.del(`/api/members/${id}`));
export const useRemindMfa = () => useMemberWrite((membershipIds: string[]) => api.post<{ sent: number }>("/api/members/remind-mfa", { membershipIds }));
export type InviteInput = { emails: string[]; workspaceRole: "admin" | "member"; roles: { ecl: EclRole; leases: LeasesRole }; message?: string };
export const useInviteMembers = () => useMemberWrite((b: InviteInput) => api.post<{ sent: number; skipped: number }>("/api/members/invites", b));
export const useResendInvite = () => useMemberWrite((id: string) => api.post(`/api/members/invites/${id}/resend`));
export const useRevokeInvite = () => useMemberWrite((id: string) => api.del(`/api/members/invites/${id}`));
