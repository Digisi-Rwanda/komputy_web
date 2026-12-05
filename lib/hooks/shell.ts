"use client";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "@/components/app/molecules/Toast";
import { ApiError } from "@/lib/api/client";
import { api } from "@/lib/api/client";
import { qk } from "@/lib/query/keys";
import { useSession } from "@/lib/auth/session";
import {
  lockedServices, shortName, toAttention, toChecklist, toLatest, toTrend,
  type AttentionDto, type MyWorkspace, type OnboardingDto, type PeriodDto, type RunDto, type RunLite, type TrendDto,
} from "@/lib/app/adapters/shell";

export function useUnreadCount() {
  const { data } = useSession();
  return useQuery({ queryKey: qk.notifications.unread, queryFn: () => api.get<{ unread: number }>("/api/notifications/unread-count"), select: (d) => d.unread, enabled: !!data?.workspace, refetchInterval: 60_000 }).data ?? 0;
}

/** My workspaces with my role label; shares the session's cache entry. */
export function useMyWorkspaces() {
  const { data } = useSession();
  return useQuery({ queryKey: qk.workspaces, queryFn: () => api.get<MyWorkspace[]>("/api/workspaces"), enabled: !!data }).data ?? [];
}

/** Current workspace for the shell: name, short code and my role label. */
export function useCurrentWorkspace() {
  const s = useSession();
  const mine = useMyWorkspaces().find((m) => m.workspace.id === s.workspace.id);
  return { ...s.workspace, short: shortName(s.workspace.name), role: mine?.role ?? (s.data?.workspaceRole ?? "") };
}

/** Services the current workspace can't open (coming soon / not enabled). Session entitlements are the source. */
export function useLockedServices() {
  return lockedServices(useSession().workspace.entitlements);
}

export function useRecentRuns() {
  const { data } = useSession();
  return useQuery({ queryKey: qk.ecl.list({ limit: "5" }), queryFn: () => api.get<{ items: RunLite[] }>("/api/ecl/runs?limit=5"), select: (d) => d.items, enabled: data?.services.ecl !== undefined && data.services.ecl !== "none", retry: false }).data ?? [];
}

/** Switch tenant: new access cookie, drop tenant caches, land on the hub (ids on the current page belong to the old tenant). */
export function useSwitchWorkspace() {
  const s = useSession();
  const router = useRouter();
  return async (id: string) => {
    try {
      await s.setWorkspace(id, "/hub");
      router.push("/hub");
      router.refresh();
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Couldn't switch workspace. Try again.");
    }
  };
}

// ---- hub / home
const canEcl = (s: ReturnType<typeof useSession>) => !!s.data?.workspace && !!s.data.services.ecl && s.data.services.ecl !== "none";

export function useEclLatest() {
  const s = useSession();
  return useQuery({ queryKey: qk.ecl.dashboard, queryFn: () => api.get<{ latest: RunDto | null }>("/api/ecl/dashboard"), select: (d) => toLatest(d.latest), enabled: canEcl(s), retry: false });
}

export function useEclQuota() {
  const s = useSession();
  return useQuery({ queryKey: qk.ecl.quota, queryFn: () => api.get<{ state: string; used: number; limit: number; unit: string }>("/api/ecl/runs/quota"), enabled: canEcl(s), retry: false });
}

/** G9: `months` = window of month ends (server default 12). */
export function useEclTrend(months = 12) {
  const s = useSession();
  return useQuery({ queryKey: [...qk.ecl.all, "trend", months], queryFn: () => api.get<TrendDto>(`/api/ecl/trend?months=${months}`), select: toTrend, enabled: canEcl(s), retry: false, placeholderData: keepPreviousData });
}

export function useAttention() {
  const s = useSession();
  return useQuery({ queryKey: qk.workspace.attention, queryFn: () => api.get<AttentionDto[]>("/api/workspaces/current/attention"), select: (d) => d.map(toAttention), enabled: !!s.data?.workspace });
}

export function useOnboarding() {
  const s = useSession();
  return useQuery({ queryKey: qk.onboarding, queryFn: () => api.get<OnboardingDto>("/api/onboarding"), enabled: !!s.data?.workspace, retry: false });
}

export function useChecklist() {
  const s = useSession();
  const o = useOnboarding();
  const ecl = s.workspace.entitlements.some((e) => e.service === "ecl" && (e.state === "active" || e.state === "trial"));
  return o.data && s.data ? toChecklist(o.data, s.data.user, ecl) : null;
}

/** PATCH /onboarding/me (welcomed, tour step, collapsed groups). */
export function useOnboardingMe() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (b: Partial<Pick<OnboardingDto, "welcomed" | "tourStep" | "sampleRun" | "collapsed">>) => api.patch<OnboardingDto>("/api/onboarding/me", b),
    onSuccess: (d) => qc.setQueryData(qk.onboarding, d),
  });
}

/** The lease period currently being closed (or the next open one). */
export function useClosePeriod() {
  const s = useSession();
  const on = s.workspace.entitlements.some((e) => e.service === "leases" && (e.state === "active" || e.state === "trial"));
  return useQuery({
    queryKey: qk.leases.periods,
    queryFn: () => api.get<PeriodDto[]>("/api/leases/close/periods"),
    select: (d) => d.findLast((p) => p.status !== "locked") ?? null,
    enabled: on && !!s.data?.services.leases && s.data.services.leases !== "none",
    retry: false,
  });
}
