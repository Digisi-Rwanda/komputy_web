"use client";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { qk } from "@/lib/query/keys";

export type InboxItem = {
  id: string; type: "lease" | "setup" | "event" | "journal"; title: string; meta: string; at: string | null; by: string; byId: string; status: string; due?: boolean;
  leaseId?: string; lease?: string; version?: number; rev?: number; liability?: string | null; rou?: string | null; returnComment?: string; setupKind?: string; batchCode?: string; period?: string;
};
export const useInbox = () => useQuery({ queryKey: qk.leases.inbox, queryFn: () => api.get<{ waiting: InboxItem[]; submitted: InboxItem[]; done: InboxItem[] }>("/api/leases/inbox") });

/** "2 h" / "3 d" since an ISO time. */
export function age(iso: string | null | undefined) {
  if (!iso) return "";
  const m = Math.max(0, (Date.now() - new Date(iso).getTime()) / 60000);
  return m < 60 ? `${Math.round(m)} min` : m < 1440 ? `${Math.round(m / 60)} h` : `${Math.round(m / 1440)} d`;
}
