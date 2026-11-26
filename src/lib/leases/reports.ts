"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { qk } from "@/lib/query/keys";
import { waitForEvent } from "@/lib/realtime";

/** Python read model (leases.report "portfolio"); every amount is a decimal string. */
export type Portfolio = {
  period: string; currency: string; register: { id: string; code: string }[];
  overview: {
    liability: string; rou: string; current: string; nonCurrent: string; due30: string; due30Count: number; expiring12: number; active: number; entities: number;
    byClass: [string, string][]; rollForward: { label: string; value: string; kind?: "total" }[]; /** [leaseId, code, name, counterparty, end, liability] */
    expiries: [string, string, string, string, string, string][];
    maturity: [string, string][]; rouByClass: [string, string, string][]; depreciationYtd: string; interestYtd: string; paymentsYtd: string; fyFrom: string;
  };
};
export type ReportFile = { id: string; fileName: string; kind: string | null; period: string | null; size: number | null; createdBy: string | null; createdAt: string | null };
export type ReportKind = "roll_forward" | "maturity" | "current_split" | "disclosure";

export const usePortfolio = (period?: string) =>
  useQuery({ queryKey: qk.leases.portfolio(period ?? ""), queryFn: () => api.get<Portfolio>(`/api/leases/reports/portfolio${period ? `?period=${period}` : ""}`) });
export const useReports = () => useQuery({ queryKey: qk.leases.reports, queryFn: () => api.get<ReportFile[]>("/api/leases/reports") });
export const reportUrl = (id: string) => api.get<{ url: string }>(`/api/leases/reports/${id}/download`);
export function useRequestReport() {
  const qc = useQueryClient();
  return useMutation({
    /** Queue the file, wait for leases.report.ready on its id, then download. Resolves false if the event didn't arrive (it shows in the list later). */
    mutationFn: async (b: { kind: ReportKind; period: string }) => {
      let id = "";
      const ready = waitForEvent((e) => e.type === "leases.report.ready" && e.data.fileId === id);
      id = (await api.post<{ queued: true; fileId: string }>("/api/leases/reports", b)).fileId;
      if (!(await ready)) return false;
      await openUrl(reportUrl(id));
      return true;
    },
    onSettled: () => qc.invalidateQueries({ queryKey: qk.leases.reports }),
  });
}
/** Presigned URLs: navigate so the browser downloads with the signed filename. */
export const openUrl = (p: Promise<{ url: string }>) => p.then(({ url }) => window.location.assign(url));
