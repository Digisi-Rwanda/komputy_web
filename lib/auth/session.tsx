"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useCallback, useContext, useEffect, type ReactNode } from "react";
import { api, ApiError } from "@/lib/api/client";
import { qk } from "@/lib/query/keys";
import type { EclRole, LeasesRole, Member, Workspace, WorkspaceRole } from "@/types/domain";

export type Role = WorkspaceRole | "staff";
type Staff = "admin" | "sales" | "support";
export type SessionData = {
  user: { id: string; name: string; email: string; initials: string; title?: string; image: string | null; emailVerified: boolean; mfa: boolean; staff: Staff | null };
  workspace: (Workspace & { status?: string }) | null;
  workspaceRole: WorkspaceRole | null;
  services: { ecl: string; leases: string };
  mfaPending: boolean; suspended: boolean; idleSignout: boolean; supportSession: { by: string; until: string; approvedBy: string } | null;
  /** G13: the workspace's two-step policy, visible to every member (null without a workspace). */
  policy: { requireMfa: boolean } | null;
};
type Mine = { workspace: Workspace; role: string; workspaceRole: WorkspaceRole; suspended: boolean; closing: boolean }[];

interface Session {
  loading: boolean;
  signedIn: boolean;
  data: SessionData | null;
  user: Member;
  /** Empty placeholder until a workspace is selected; check `data.workspace` when it matters. */
  workspace: Workspace;
  workspaces: Workspace[];
  members: Member[];
  role: Role;
  staff: Staff | null;
  onboarded: boolean;
  /** Call after a successful sign-in/MFA/invite accept: cookies are set, so refetch the session. */
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  setWorkspace: (id: string, next?: string) => Promise<string>;
}

const Ctx = createContext<Session | null>(null);
const EMPTY_WS: Workspace = { id: "", name: "", legalName: "", initial: "", country: "", currency: "", entitlements: [] };

async function fetchSession() {
  try { return await api.get<SessionData>("/api/auth/session"); }
  catch (e) { if (e instanceof ApiError && e.isAuth) return null; throw e; }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: qk.session, queryFn: fetchSession, staleTime: 60_000 });
  const d = q.data ?? null;
  const hasWs = !!d?.workspace;
  const ws = useQuery({ queryKey: qk.workspaces, queryFn: () => api.get<Mine>("/api/workspaces"), enabled: !!d });
  const members = useQuery({ queryKey: qk.members, queryFn: () => api.get<Member[]>("/api/members"), enabled: hasWs, retry: false });

  useEffect(() => {
    // Only signed-in screens mount this provider, so an ended session has nothing left to show here.
    const onExpired = () => {
      qc.setQueryData(qk.session, null);
      window.location.replace(`/sign-in?expired=1&next=${encodeURIComponent(window.location.pathname + window.location.search)}`);
    };
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, [qc]);

  const signIn = useCallback(async () => { await qc.invalidateQueries({ queryKey: qk.session }); }, [qc]);
  const signOut = useCallback(async () => {
    await api.post("/api/auth/sign-out", {}, { noRefresh: true }).catch(() => {});
    qc.clear();
    qc.setQueryData(qk.session, null);
  }, [qc]);
  const setWorkspace = useCallback(async (workspaceId: string, next?: string) => {
    const r = await api.post<{ next: string }>("/api/workspaces/select", { workspaceId, next });
    // New access cookie carries the new tenant: drop every tenant-scoped cache.
    await qc.resetQueries();
    return r.next;
  }, [qc]);

  const user: Member = d
    ? { id: d.user.id, name: d.user.name, initials: d.user.initials, email: d.user.email, title: d.user.title, workspaceRole: d.workspaceRole ?? "member",
        ecl: d.services.ecl as EclRole, leases: d.services.leases as LeasesRole, mfa: d.user.mfa, status: "active", lastActive: "" }
    : { id: "", name: "", initials: "", email: "", workspaceRole: "member", ecl: "none" as EclRole, leases: "none" as LeasesRole, mfa: false, status: "active", lastActive: "" };

  const value: Session = {
    loading: q.isPending,
    // Optimistic while loading so the shell doesn't bounce to /sign-in; proxy.ts already checked the cookie.
    signedIn: q.isPending || !!d,
    data: d,
    user,
    workspace: d?.workspace ?? EMPTY_WS,
    workspaces: (ws.data ?? []).map((m) => m.workspace),
    members: members.data ?? [],
    role: d?.user.staff ? "staff" : (d?.workspaceRole ?? "member"),
    staff: d?.user.staff ?? null,
    onboarded: hasWs,
    signIn, signOut, setWorkspace,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSession() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSession must be used inside SessionProvider");
  return v;
}
