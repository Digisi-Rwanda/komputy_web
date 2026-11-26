"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { qk } from "@/lib/query/keys";
import type { Onboarding } from "./types";

const EMPTY: Onboarding = { done: [], dismissed: false, welcomed: true, tourStep: null, sampleRun: "none", collapsed: [] };

export function useOnboarding() {
  const q = useQuery({ queryKey: qk.onboarding, queryFn: () => api.get<Onboarding>("/api/onboarding") });
  return q.data ?? EMPTY;
}

/** Optimistic: the checklist and tour must react instantly. Workspace fields (task/done/dismissed) → PATCH /onboarding, per-user → PATCH /onboarding/me. */
export function useUpdateOnboarding() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: { task?: string; done?: boolean; dismissed?: boolean } | { welcomed?: boolean; tourStep?: number | null; sampleRun?: Onboarding["sampleRun"]; collapsed?: string[] }) =>
      api.patch<Onboarding>("task" in p || "dismissed" in p ? "/api/onboarding" : "/api/onboarding/me", p),
    onMutate: (p) => {
      const cur = qc.getQueryData<Onboarding>(qk.onboarding);
      if (!cur) return;
      const { task, done, ...rest } = p as { task?: string; done?: boolean } & Partial<Onboarding>;
      const next = { ...cur, ...rest };
      if (task) next.done = done ? [...new Set([...cur.done, task])] : cur.done.filter((d) => d !== task);
      qc.setQueryData(qk.onboarding, next);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: qk.onboarding }),
  });
}
