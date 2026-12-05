"use client";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { qk } from "@/lib/query/keys";
import { toSessions, type AccountDto, type ProfileInput, type SecurityEventsDto, type SessionDto } from "@/lib/app/adapters/account";

export const useAccount = () => useQuery({ queryKey: qk.account.all, queryFn: () => api.get<AccountDto>("/api/account") });
/** G11: own sign-in/MFA/password events, keyset paged. */
export const useSecurityEvents = () =>
  useInfiniteQuery({
    queryKey: [...qk.account.all, "security-events"],
    initialPageParam: "",
    queryFn: ({ pageParam }) => api.get<SecurityEventsDto>(`/api/account/security-events?limit=20${pageParam ? `&cursor=${pageParam}` : ""}`),
    getNextPageParam: (p) => p.nextCursor ?? undefined,
    select: (d) => d.pages.flatMap((p) => p.items),
  });
export const useMySessions = () => useQuery({ queryKey: qk.account.sessions, queryFn: () => api.get<SessionDto[]>("/api/account/sessions"), select: toSessions });

/** Account write that refreshes the account + session caches. */
function useAccountWrite<V, R>(fn: (v: V) => Promise<R>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => { qc.invalidateQueries({ queryKey: qk.account.all }); qc.invalidateQueries({ queryKey: qk.session }); } });
}
export const useUpdateProfile = () => useAccountWrite((b: ProfileInput) => api.patch<AccountDto>("/api/account/profile", b));
export const useSetPhoto = () => useAccountWrite((photo: string | null) => api.put<{ photo: string | null }>("/api/account/photo", { photo }));
export const useSetAppearance = () => useAccountWrite((b: Record<string, string>) => api.put("/api/account/appearance", b));
export const useChangeEmail = () => useAccountWrite((email: string) => api.post("/api/account/email-change", { email }));
export const useChangePassword = () => useAccountWrite((b: { current: string; next: string }) => api.post("/api/account/password", b));
export const useMfaSetup = () => useMutation({ mutationFn: (password: string) => api.post<{ uri: string; secret: string; backupCodes: string[] }>("/api/account/mfa/setup", { password }) });
export const useMfaVerify = () => useAccountWrite((code: string) => api.post("/api/account/mfa/verify", { code }));
export const useMfaDisable = () => useAccountWrite((password: string) => api.post("/api/account/mfa/disable", { password }));
export const useBackupCodes = () => useMutation({ mutationFn: (password: string) => api.post<{ backupCodes: string[] }>("/api/account/mfa/backup-codes", { password }) });

export function useRevokeSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => (id === "others" ? api.post("/api/account/sessions/revoke-others") : api.del(`/api/account/sessions/${id}`)),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.account.sessions }),
  });
}
