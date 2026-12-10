"use client";
// The IFRS rulebook (/api/platform/rulebook for staff, /api/leases/rulebook for workspaces).
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { putBytes } from "@/lib/api/upload";
import { qk } from "@/lib/query/keys";

export type Rule = {
  id: string; key: string; version: number; framework: string; ref: string; title: string; summary: string; params: Record<string, unknown>;
  applies: "calculation" | "check" | "disclosure" | "guidance"; change: "new" | "amend" | "withdraw"; effectiveFrom: string;
  status: "draft" | "approved" | "rejected"; source: string; uploadId: string | null; quote: string | null; page: number | null; createdAt: string; approvedAt: string | null;
};
export type RuleUpload = { id: string; fileName: string; status: "uploading" | "reading" | "done" | "failed"; message: string | null; proposals: number; model: string | null; cost: string | null; createdAt: string };
export type Rulebook = { today: string; rules: Rule[]; inForce: string[]; uploads: RuleUpload[] };
export type RulesInUse = { today: string; rules: Rule[]; upcoming: Rule[] };
export type RulePatch = Partial<Pick<Rule, "framework" | "ref" | "title" | "summary" | "params" | "applies" | "effectiveFrom">>;

const P = "/platform/rulebook";
export const APPLIES: Record<Rule["applies"], string> = { calculation: "Calculation", check: "Check", disclosure: "Disclosure", guidance: "Guidance" };
export const CHANGE: Record<Rule["change"], string> = { new: "New provision", amend: "Amendment", withdraw: "Withdrawal" };

export const useRulebook = () =>
  useQuery({
    queryKey: qk.platform.rulebook,
    queryFn: () => api.get<Rulebook>(P),
    refetchInterval: (q) => (q.state.data?.uploads.some((u) => u.status === "reading" || u.status === "uploading") ? 3000 : false),
  });
export const useRulesInUse = () => useQuery({ queryKey: qk.leases.rulebook, queryFn: () => api.get<RulesInUse>("/leases/rulebook"), retry: false });

function useWrite<V, T = unknown>(fn: (v: V) => Promise<T>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: qk.platform.rulebook }) });
}
export const usePatchRule = () => useWrite((b: { id: string; patch: RulePatch }) => api.patch(`${P}/rules/${b.id}`, b.patch));
export const useDecideRule = () => useWrite((b: { id: string; approve: boolean }) => api.post(`${P}/rules/${b.id}/${b.approve ? "approve" : "reject"}`));
export const useDraftRule = () =>
  useWrite((b: RulePatch & { key: string; change: Rule["change"] }) => api.post<{ id: string }>(`${P}/rules`, b));

/** Upload an amendment: presign, PUT the bytes, complete (queues the AI read). */
export const useUploadAmendment = () =>
  useWrite(async (file: File) => {
    const contentType = file.type || "application/octet-stream";
    const u = await api.post<{ id: string; url?: string; partSize?: number; urls?: string[] }>(`${P}/uploads`, { name: file.name, size: file.size, contentType });
    const parts = u.url ? await putBytes(file, [u.url], 0) : await putBytes(file, u.urls ?? [], u.partSize ?? file.size);
    await api.post(`${P}/uploads/${u.id}/complete`, u.url ? {} : { parts });
    return u.id;
  });
export const amendmentUrl = (id: string) => api.get<{ url: string; fileName: string }>(`${P}/uploads/${id}/file`);
