"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { qk } from "@/lib/query/keys";
import { toast } from "@/components/app/molecules/Toast";
import { toNotification, toPrefs, type NotificationKind, type NotificationListDto, type PrefsDto } from "@/lib/app/adapters/shell";

export function useNotifications() {
  return useQuery({
    queryKey: qk.notifications.list(),
    queryFn: () => api.get<NotificationListDto>("/api/notifications"),
    select: (d) => ({ items: d.items.map((n) => toNotification(n)), muted: d.muted, unread: d.unread }),
  });
}

export function useNotificationPrefs() {
  return useQuery({ queryKey: qk.notifications.prefs, queryFn: () => api.get<PrefsDto>("/api/notifications/preferences"), select: toPrefs });
}

const fail = (e: Error) => toast(e.message || "Couldn't save. Try again.");

/** ids omitted = mark everything read. */
export function useMarkRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ids?: string[]) => api.post("/api/notifications/read", ids ? { ids } : {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.notifications.all }),
    onError: fail,
  });
}

export function useSavePref() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (b: { cell?: string; on?: boolean; digest?: PrefsDto["digest"] }) => api.patch<PrefsDto>("/api/notifications/preferences", b),
    onSuccess: (d) => qc.setQueryData(qk.notifications.prefs, d),
    onError: fail,
  });
}

export function useMute() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (b: { kind: NotificationKind; muted: boolean }) => api.put("/api/notifications/muted", b),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.notifications.all }),
    onError: fail,
  });
}
