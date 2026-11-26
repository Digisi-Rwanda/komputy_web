"use client";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { qk } from "@/lib/query/keys";
import type {
  AuditRow,
  Comparison,
  Dashboard,
  ExceptionPage,
  Explorer,
  InputFile,
  LoanDetail,
  LoanPage,
  Methodology,
  OutputFile,
  SegmentRow,
  Summary,
} from "@/lib/ecl/types";

const qs = (p: Record<string, string | number | undefined>) => {
  const s = new URLSearchParams(
    Object.entries(p)
      .filter(([, v]) => v !== undefined && v !== "")
      .map(([k, v]) => [k, String(v)]),
  ).toString();
  return s ? `?${s}` : "";
};
const run = (id: string) => `/api/ecl/runs/${id}`;
function useResult<T>(
  id: string | undefined,
  what: string,
  params?: Record<string, string | number | undefined>,
  enabled = true,
) {
  return useQuery({
    queryKey: qk.ecl.results(id ?? "", what, params),
    queryFn: () => api.get<T>(`${run(id!)}/${what}${qs(params ?? {})}`),
    enabled: !!id && enabled,
  });
}

export const useDashboard = () =>
  useQuery({
    queryKey: qk.ecl.dashboard,
    queryFn: () => api.get<Dashboard>("/api/ecl/dashboard"),
  });
export const useCompare = (a?: string, b?: string) =>
  useQuery({
    queryKey: qk.ecl.compare(a ?? "", b ?? ""),
    queryFn: () => api.get<Comparison>(`/api/ecl/compare${qs({ a, b })}`),
    enabled: !!a && !!b,
  });

export const useSummary = (id: string, enabled = true) =>
  useResult<Summary>(id, "summary", undefined, enabled);
export const useSegments = (id: string | undefined, enabled = true) =>
  useResult<SegmentRow[]>(id, "segments", undefined, enabled);
export const useExplorer = (id: string | undefined, segment?: string) =>
  useResult<Explorer>(id, "explorer", { segment, top: 10 });
export const useLoan = (id: string | undefined, loanId?: string) =>
  useResult<LoanDetail>(
    id,
    `loans/${encodeURIComponent(loanId ?? "")}`,
    undefined,
    !!loanId,
  );
export const useInputs = (id: string) => useResult<InputFile[]>(id, "inputs");
export const useOutputs = (id: string, enabled = true) =>
  useResult<OutputFile[]>(id, "outputs", undefined, enabled);
export const useMethodology = (id: string) =>
  useResult<Methodology>(id, "methodology");
export const useAudit = (id: string) => useResult<AuditRow[]>(id, "audit");

export type LoanFilter = {
  segment?: string;
  stage?: string;
  q?: string;
  capped?: "true";
  sort?: "loan" | "ecl";
};
/** Loan-level rows, keyset paged (`next` cursor). */
export const useLoans = (id: string, f: LoanFilter, enabled = true) =>
  useInfiniteQuery({
    queryKey: qk.ecl.results(id, "loans", f),
    initialPageParam: "",
    queryFn: ({ pageParam }) =>
      api.get<LoanPage>(
        `${run(id)}/loans${qs({ ...f, limit: 100, cursor: pageParam || undefined })}`,
      ),
    getNextPageParam: (p) => p.next ?? undefined,
    enabled,
  });

export const useExceptions = (id: string, f: { category?: string }) =>
  useInfiniteQuery({
    queryKey: qk.ecl.results(id, "exceptions", f),
    initialPageParam: "",
    queryFn: ({ pageParam }) =>
      api.get<ExceptionPage>(
        `${run(id)}/exceptions${qs({ ...f, limit: 200, cursor: pageParam || undefined })}`,
      ),
    getNextPageParam: (p) => p.next ?? undefined,
  });
