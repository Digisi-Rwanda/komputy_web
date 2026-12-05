"use client";
// Run results reads (copied from komputy_web/src/lib/ecl/results.ts, returning view types).
import { keepPreviousData, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { qk } from "@/lib/query/keys";
import { toSegment, type RunDto, type SegmentDto } from "@/lib/app/adapters/ecl";
import {
  toAudit, toException, toExceptionCounts, toInput, toLoan, toLoanDetail, toMethodology, toOutput, toPdHistoryRows, toPdMatrix, toRecon, toSummary,
  type AuditDto, type PdHistoryDto, type ReconDto, type ExceptionPageDto, type LoanDetailDto, type LoanPageDto, type MethodologyDto, type OutputDto, type PdMatrixDto, type SummaryDto, type UploadDto,
} from "@/lib/app/adapters/run";

const qs = (p: Record<string, string | number | undefined>) => {
  const s = new URLSearchParams(Object.entries(p).filter(([, v]) => v !== undefined && v !== "").map(([k, v]) => [k, String(v)])).toString();
  return s ? `?${s}` : "";
};
const run = (id: string) => `/api/ecl/runs/${id}`;
function useResult<T, V>(id: string, what: string, select: (d: T) => V, params?: Record<string, string | number | undefined>, enabled = true) {
  return useQuery({ queryKey: qk.ecl.results(id, what, params), queryFn: () => api.get<T>(`${run(id)}/${what}${qs(params ?? {})}`), select, enabled: !!id && enabled });
}

export const useSummary = (id: string, enabled = true) => useResult<SummaryDto, ReturnType<typeof toSummary>>(id, "summary", toSummary, undefined, enabled);
export const useSegments = (id: string, enabled = true) => useResult<SegmentDto[], ReturnType<typeof toSegment>[]>(id, "segments", (d) => d.map(toSegment), undefined, enabled);
export const usePdMatrix = (id: string, segment?: string, enabled = true) => useResult<PdMatrixDto, ReturnType<typeof toPdMatrix>>(id, "pd-matrix", toPdMatrix, { segment }, enabled && !!segment);
export const useLoan = (id: string, loanId: string) => useResult<LoanDetailDto, ReturnType<typeof toLoanDetail>>(id, `loans/${encodeURIComponent(loanId)}`, toLoanDetail);
export const useInputs = (id: string, enabled = true) => useResult<UploadDto[], ReturnType<typeof toInput>[]>(id, "inputs", (d) => d.map(toInput), undefined, enabled);
export const useOutputs = (id: string, enabled = true) => useResult<OutputDto[], ReturnType<typeof toOutput>[]>(id, "outputs", (d) => d.map(toOutput), undefined, enabled);
export const useMethodology = (id: string, enabled = true) => useResult<MethodologyDto, ReturnType<typeof toMethodology>>(id, "methodology", toMethodology, undefined, enabled);
export const useAudit = (id: string, enabled = true) => useResult<AuditDto[], ReturnType<typeof toAudit>>(id, "audit", toAudit, undefined, enabled);
export const useReconciliation = (id: string, enabled = true) => useResult<ReconDto[], ReturnType<typeof toRecon>>(id, "reconciliation", toRecon, undefined, enabled);

/** N4: loan-level PD history (rows flagged EC-16/EC-17 are kept for review), offset paged. `available: false` = the run kept none. */
export type { PdHistoryRow } from "@/lib/app/adapters/run";
const PD_PAGE = 1000;
export const usePdHistory = (id: string, segment: string | undefined) =>
  useInfiniteQuery({
    queryKey: qk.ecl.results(id, "pd-history", { segment }),
    enabled: !!id && !!segment,
    initialPageParam: 0,
    queryFn: ({ pageParam }) => api.get<PdHistoryDto>(`${run(id)}/segments/${encodeURIComponent(segment!)}/pd-history${qs({ offset: pageParam, limit: PD_PAGE })}`),
    getNextPageParam: (p, all) => { const n = all.reduce((a, x) => a + x.rows.length, 0); return n < p.total && p.rows.length ? n : undefined; },
    select: (d) => ({ available: d.pages[0]?.available ?? false, total: d.pages[0]?.total ?? 0, counts: d.pages[0]?.counts, rows: d.pages.flatMap(toPdHistoryRows) }),
  });

export type LoanFilter = { segment?: string; stage?: string; q?: string; minEcl?: string; capped?: "true"; sort?: "loan" | "ecl" };
/** Loan rows, keyset paged (`next` cursor), 100 per page. */
export const useLoans = (id: string, f: LoanFilter, enabled = true) =>
  useInfiniteQuery({
    queryKey: qk.ecl.results(id, "loans", f),
    initialPageParam: "",
    queryFn: ({ pageParam }) => api.get<LoanPageDto>(`${run(id)}/loans${qs({ ...f, limit: 100, cursor: pageParam || undefined })}`),
    getNextPageParam: (p) => p.next ?? undefined,
    select: (d) => ({ rows: d.pages.flatMap((p) => p.rows.map(toLoan)), total: d.pages[0]?.total ?? 0 }),
    placeholderData: keepPreviousData,
    enabled: !!id && enabled,
  });

/** Exceptions, keyset paged; category is the server's label ("ECL cap"); counts cover every category. */
export const useExceptions = (id: string, f: { category?: string; q?: string }) =>
  useInfiniteQuery({
    queryKey: qk.ecl.results(id, "exceptions", f),
    initialPageParam: "",
    queryFn: ({ pageParam }) => api.get<ExceptionPageDto>(`${run(id)}/exceptions${qs({ ...f, limit: 200, cursor: pageParam || undefined })}`),
    getNextPageParam: (p) => p.next ?? undefined,
    select: (d) => ({ rows: d.pages.flatMap((p) => p.rows.map(toException)), total: d.pages[0]?.total ?? 0, counts: toExceptionCounts(d.pages[0]?.counts ?? {}) }),
    placeholderData: keepPreviousData,
  });

/** Latest computed run, for /ecl/results (the nav item opens its explorer). */
export const useLatestComputed = () => useQuery({ queryKey: qk.ecl.computed, queryFn: () => api.get<RunDto[]>("/api/ecl/computed-runs"), select: (d) => d[0]?.id ?? null });

type ExplorerDto = { loans: number; ecl: string; exposure: string; cureRate: string | null; avgLgd: string | null; stages: { stage: number; ecl: string; exposure: string; share: string }[] };
/** Totals + stage split for the whole run or one segment. */
export const useExplorer = (id: string, segment?: string) =>
  useResult<ExplorerDto, { loans: number; ecl: number; exposure: number; cureRate: number | null; avgLgd: number | null; stages: { stage: 1 | 2 | 3; ecl: number; outstanding: number; coverage: number }[] }>(
    id, "explorer",
    (d) => ({
      loans: d.loans, ecl: Number(d.ecl), exposure: Number(d.exposure), cureRate: d.cureRate == null ? null : Number(d.cureRate), avgLgd: d.avgLgd == null ? null : Number(d.avgLgd),
      stages: d.stages.map((s) => ({ stage: s.stage as 1 | 2 | 3, ecl: Number(s.ecl), outstanding: Number(s.exposure), coverage: Number(s.exposure) ? Number(s.ecl) / Number(s.exposure) : 0 })),
    }),
    { segment, top: 1 },
  );
