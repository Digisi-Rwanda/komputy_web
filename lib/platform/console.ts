"use client";
// Staff console (/api/platform). Backend enforces staff role per route; the UI only hides what the role can't do.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, withStepUp } from "@/lib/api/client";
import { qk } from "@/lib/query/keys";
import type { Lead, PWorkspace } from "@/types/domain";

export type Svc = "ecl" | "leases";
export type StaffRole = "admin" | "sales" | "support";
export type AuditRow = {
  id: string;
  at: string;
  actor: string;
  actorId: string | null;
  action: string;
  ws: string;
  wsId: string | null;
  detail: string;
  reason: string;
};
export type PLead = Lead & { assigneeId?: string; timeline: string[] };
export type Overview = {
  stats: [string, string, string, string][];
  adoption: [string, number, string][];
  waitlist: [string, number][];
  byState: {
    m: string;
    trial: number;
    active: number;
    suspended: number;
    expired: number;
  }[];
  trials: PWorkspace[];
};
export type PSession = {
  id: string;
  staff: string;
  staffId: string;
  reason: string;
  minutes: number;
  status: string;
  startsAt: string | null;
  endsAt: string | null;
  actions: number;
};
export type PMember = {
  id: string;
  name: string;
  email: string;
  role: string;
  mfa: boolean;
  last: string;
  verified: boolean;
  active: boolean;
};
export type Detail = {
  workspace: PWorkspace;
  tenant: {
    slug: string;
    plan: string;
    createdAt: string;
    status: string;
    supportPolicy: "approve" | "auto" | "never";
    accountManager?: string;
    accountManagerId: string | null;
    currency: string;
    engineVersionPin: string | null;
  };
  services: {
    service: Svc;
    state: string;
    trialEndsAt: string | null;
    startsAt: string | null;
    endsAt: string | null;
    limits: Record<string, number>;
    watermark: boolean;
    contractRef: string | null;
    priceNote: string | null;
    clientMessage: string | null;
  }[];
  members: PMember[];
  notes: { body: string; by: string }[];
  sessions: PSession[];
  usageSeries: { m: string; runs: number; leases: number }[];
  intakeAi?: { enabled: boolean; contracts: number; cost: number };
  requests: PLead[];
  audit: AuditRow[];
};
export type Person = {
  id: string;
  name: string;
  email: string;
  ws: string[];
  mfa: boolean;
  last: string;
  status: "active" | "disabled";
};
export type People = {
  people: Person[];
  staff: [string, string, string, StaffRole][];
};
export type Pkg = {
  name: string;
  price: string;
  unit: string;
  detail: string;
  cta: string;
  featured: boolean;
  features: string[];
};
export type CatalogDraft = {
  services: { name: string; status: "live" | "soon" | "hidden" }[];
  packages: Pkg[];
  trialDefaults: [string, string][];
};
export type Catalog = {
  draft: CatalogDraft | null;
  published: CatalogDraft | null;
  publishedAt: string | null;
  publishedBy: string | null;
};
export type Engines = {
  running: Record<string, string | null>;
  versions: {
    id: string;
    svc: string;
    service: Svc;
    v: string;
    status: string;
    released: string;
    ws: number;
    notes: string[];
  }[];
};
export type Health = {
  status: string;
  version: string;
  rows: [string, string, string][];
  latency: { h: string; p50: number | null; p95: number | null }[];
  incidents: [string, string, string][];
  workers: Record<string, { status: string; version?: string; at?: string }>;
  queues: Record<string, Record<string, number> | null>;
};
export type AuditQuery = {
  q?: string;
  action?: string;
  tenantId?: string;
  from?: string;
  to?: string;
};
export type EntitlementInput = {
  service: Svc;
  kind: "trial" | "extend" | "units" | "activate" | "suspend" | "expire";
  reason: string;
  days?: number;
  limits?: Record<string, number>;
  startsAt?: string;
  endsAt?: string;
  contractRef?: string;
  priceNote?: string;
  clientMessage?: string;
  watermark?: boolean;
  linkedRequest?: string;
};

const P = "/api/platform";
const qs = (q: Record<string, string | undefined>) =>
  new URLSearchParams(
    Object.entries(q).filter(([, v]) => v) as [string, string][],
  ).toString();

export const useOverview = () =>
  useQuery({
    queryKey: qk.platform.overview,
    queryFn: () => api.get<Overview>(`${P}/overview`),
  });
export const usePWorkspaces = () =>
  useQuery({
    queryKey: qk.platform.workspaces,
    queryFn: () => api.get<PWorkspace[]>(`${P}/workspaces`),
  });
export const usePWorkspace = (id: string) =>
  useQuery({
    queryKey: qk.platform.workspace(id),
    queryFn: () => api.get<Detail>(`${P}/workspaces/${id}`),
    // platform.support.updated (realtime) refetches this when the client decides.
  });
export const useLeads = () =>
  useQuery({
    queryKey: qk.platform.requests,
    queryFn: () => api.get<PLead[]>(`${P}/requests`),
  });
export const usePeople = () =>
  useQuery({
    queryKey: qk.platform.users,
    queryFn: () => api.get<People>(`${P}/users`),
  });
export const useCatalog = () =>
  useQuery({
    queryKey: qk.platform.catalog,
    queryFn: () => api.get<Catalog>(`${P}/catalog`),
  });
export const useEngines = () =>
  useQuery({
    queryKey: qk.platform.engines,
    queryFn: () => api.get<Engines>(`${P}/engines`),
  });
export const useHealth = () =>
  useQuery({
    queryKey: qk.platform.health,
    queryFn: () => api.get<Health>(`${P}/health`),
    refetchInterval: 30_000,
  });
export const useAudit = (q: AuditQuery) =>
  useQuery({
    queryKey: qk.platform.audit(q),
    queryFn: () =>
      api.get<{ rows: AuditRow[]; nextCursor: string | null }>(
        `${P}/audit?${qs({ ...q, limit: "500" })}`,
      ),
  });
export const auditCsvUrl = (q: AuditQuery) =>
  `${P}/audit.csv?${qs({ ...q, limit: "500" })}`;

/** Any console write: refetch every platform key afterwards (writes touch overview, lists and detail at once). */
function useWrite<V, T = unknown>(fn: (v: V) => Promise<T>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.platform.all }),
  });
}

export const useCreateWorkspace = () =>
  useWrite(
    (b: {
      name: string;
      ownerEmail: string;
      country: string;
      services: Svc[];
    }) => api.post<{ id: string }>(`${P}/workspaces`, b),
  );
export const useChangeEntitlement = (id: string) =>
  useWrite((b: EntitlementInput) =>
    api.post<{ proposed: boolean }>(`${P}/workspaces/${id}/entitlements`, b),
  );
export const useWorkspaceStatus = (id: string) =>
  useWrite((b: { suspend: boolean; reason: string }) =>
    api.post<{ status: string }>(`${P}/workspaces/${id}/status`, b),
  );
export const useIntakeAi = (id: string) =>
  useWrite((b: { enabled: boolean; reason: string }) =>
    api.post(`${P}/workspaces/${id}/intake-ai`, b),
  );
export const useAccountManager = (id: string) =>
  useWrite((userId: string | null) =>
    api.put(`${P}/workspaces/${id}/account-manager`, { userId }),
  );
export const useAddNote = (id: string) =>
  useWrite((body: string) => api.post(`${P}/workspaces/${id}/notes`, { body }));
export const useRequestSupport = (id: string) =>
  useWrite((b: { reason: string; minutes: 30 | 60 | 120 }) =>
    api.post<{ id: string; status: string }>(
      `${P}/workspaces/${id}/support`,
      b,
    ),
  );
export const useEndSupport = (id: string) =>
  useWrite(() => api.post(`${P}/workspaces/${id}/support/end`));
export const usePurge = (id: string) =>
  useWrite((b: { confirm: string; reason: string; token: string }) =>
    api.post(
      `${P}/workspaces/${id}/purge`,
      { confirm: b.confirm, reason: b.reason },
      withStepUp(b.token),
    ),
  );
export const usePatchLead = () =>
  useWrite(
    ({
      id,
      ...b
    }: {
      id: string;
      stage?: string;
      note?: string;
      assigneeId?: string | null;
    }) => api.patch(`${P}/requests/${id}`, b),
  );
export const useSetUserActive = () =>
  useWrite((b: { id: string; active: boolean; reason: string }) =>
    api.post(`${P}/users/${b.id}/${b.active ? "enable" : "disable"}`, {
      reason: b.reason,
    }),
  );
export const useResetMfa = () =>
  useWrite((b: { id: string; note: string; token: string }) =>
    api.post(
      `${P}/users/${b.id}/reset-mfa`,
      { note: b.note },
      withStepUp(b.token),
    ),
  );
export const useAddStaff = () =>
  useWrite((b: { email: string; role: StaffRole }) =>
    api.post<{ id: string }>(`${P}/staff`, b),
  );
export const useStaffRole = () =>
  useWrite((b: { id: string; role: StaffRole }) =>
    api.put(`${P}/staff/${b.id}`, { role: b.role }),
  );
export const useRemoveStaff = () =>
  useWrite((id: string) => api.del(`${P}/staff/${id}`));
export const useSaveCatalog = () =>
  useWrite((b: { draft: CatalogDraft; publish: boolean }) =>
    api.put<Catalog>(`${P}/catalog`, b),
  );
export const usePromote = () =>
  useWrite((b: { service: Svc; version: string; token: string }) =>
    api.post(
      `${P}/engines/promote`,
      { service: b.service, version: b.version },
      withStepUp(b.token),
    ),
  );
