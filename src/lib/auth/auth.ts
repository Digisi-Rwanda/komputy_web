"use client";
import { useMutation, useQuery } from "@tanstack/react-query";
import { api, ApiError } from "@/lib/api/client";
import { qk } from "@/lib/query/keys";
import { useSession } from "./session";

// Public auth calls: never run the 401 → refresh dance (a wrong password is a 401).
const pub = { noRefresh: true } as const;

export type SignInResult = { next: string; mfaRequired: boolean; challenge?: string };
export type InvitePreview = { id: string; email: string; tenant: string; inviter: string; inviterEmail: string; inviterInitials: string; workspaceRole: "owner" | "admin" | "member"; serviceRoles: { ecl: string; leases: string }; usable: boolean; existingAccount: boolean } | null;

export const useSignIn = () => useMutation({ mutationFn: (b: { email: string; password: string; keep?: boolean; next?: string }) => api.post<SignInResult>("/api/auth/sign-in", b, pub) });
export type SignUpInput = { name: string; email: string; password: string; company: string; country: string; currency?: string; fye?: string; size?: string; services: string[]; terms: boolean };
export const useSignUp = () => useMutation({ mutationFn: (b: SignUpInput) => api.post<{ next: string }>("/api/auth/sign-up", b, pub) });
export const useVerifyMfa = () => useMutation({ mutationFn: (b: { challenge: string; code: string; mode: "totp" | "backup"; trust?: boolean }) => api.post<{ next: string }>("/api/auth/mfa/verify", b, pub) });
export const useVerifyEmail = () => useMutation({ mutationFn: (token: string) => api.post<{ next: string }>("/api/auth/verify-email", { token }, pub) });
export const useResendVerification = () => useMutation({ mutationFn: (email: string) => api.post<{ message: string }>("/api/auth/verify-email/resend", { email }, pub) });
export const useForgotPassword = () => useMutation({ mutationFn: (email: string) => api.post<{ message: string }>("/api/auth/forgot-password", { email }, pub) });
export const useResetPassword = () => useMutation({ mutationFn: (b: { token: string; password: string; confirm: string }) => api.post<{ ok: boolean }>("/api/auth/reset-password", b, pub) });
export const useInvite = (id: string) => useQuery({ queryKey: qk.invite(id), queryFn: () => api.get<InvitePreview>(`/api/auth/invites/${id}`, pub), retry: false });
export const useAcceptInvite = (id: string) => useMutation({ mutationFn: (b: { mode: "new" | "existing"; name?: string; password?: string; terms?: boolean }) => api.post<{ next: string }>(`/api/auth/invites/${id}/accept`, b) });
export const useStepUp = () => useMutation({ mutationFn: (b: { password?: string; code?: string }) => api.post<{ token: string; expiresIn: number }>("/api/auth/step-up", b) });

/** Sign-in lockout info carried on ApiError.data. */
export function lockInfo(e: unknown) {
  const d = (e instanceof ApiError ? e.data : null) as { attemptsLeft?: number; lockedUntil?: number } | null;
  return { attemptsLeft: d?.attemptsLeft, lockedUntil: d?.lockedUntil ? new Date(d.lockedUntil) : undefined };
}

/** After a call that set cookies: refresh the session and go where the API says. */
export function useFinishAuth() {
  const { signIn } = useSession();
  return async (next: string, push: (href: string) => void) => { await signIn(); push(next); };
}
