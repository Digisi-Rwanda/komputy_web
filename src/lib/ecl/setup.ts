"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { qk } from "@/lib/query/keys";
import type { Download, Setup, SetupSegment, SetupThresholds } from "@/lib/ecl/types";

const S = "/api/ecl/setup";
export const useSetup = () => useQuery({ queryKey: qk.ecl.setup, queryFn: () => api.get<Setup>(S) });

function useSetupWrite<V, T>(fn: (v: V) => Promise<T>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: qk.ecl.setup }) });
}
export const useSaveSegment = () =>
  useSetupWrite((v: { id?: string; name: string; isActive?: boolean }) =>
    v.id ? api.patch<SetupSegment>(`${S}/segments/${v.id}`, { name: v.name, isActive: v.isActive }) : api.post<SetupSegment>(`${S}/segments`, { name: v.name }));
/** Haircut is a percent string "0".."100" (two decimals). */
export const useSaveCollateral = () =>
  useSetupWrite((v: { id?: string; name: string; haircut: string; timeToRealize: number; isActive?: boolean }) =>
    v.id ? api.patch<unknown>(`${S}/collateral-types/${v.id}`, { haircut: v.haircut, timeToRealize: v.timeToRealize, isActive: v.isActive })
      : api.post<unknown>(`${S}/collateral-types/batch`, { items: [{ name: v.name, haircut: v.haircut, timeToRealize: v.timeToRealize }] }));
export const useSaveThresholds = () => useSetupWrite((v: Record<string, string | number>) => api.put<SetupThresholds>(`${S}/thresholds`, v));
export const templateDownload = (kind: string) => api.get<Download>(`${S}/templates/${kind.toUpperCase()}/download`);
export type RunDefaults = { currency: string; reviewerId: string | null; reviewers: { id: string; name: string }[]; updatedAt: string | null };
export const useDefaults = () => useQuery({ queryKey: [...qk.ecl.setup, "defaults"], queryFn: () => api.get<RunDefaults>(`${S}/defaults`) });
export const useSaveDefaults = () => useSetupWrite((v: { currency: string; reviewerId: string | null }) => api.put<RunDefaults>(`${S}/defaults`, v));
