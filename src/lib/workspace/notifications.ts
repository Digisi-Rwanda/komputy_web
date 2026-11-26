"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { qk } from "@/lib/query/keys";
import type { NotificationKind, NotificationList, NotificationPrefs } from "./types";

export const useNotifications = () => useQuery({ queryKey: qk.notifications.list(), queryFn: () => api.get<NotificationList>("/api/notifications") });
export const useUnreadCount = () => useQuery({ queryKey: qk.notifications.unread, queryFn: () => api.get<{ unread: number }>("/api/notifications/unread-count").then((r) => r.unread) });
export const useNotificationPrefs = () => useQuery({ queryKey: qk.notifications.prefs, queryFn: () => api.get<NotificationPrefs>("/api/notifications/preferences") });

function useNotifWrite<V, R>(fn: (v: V) => Promise<R>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: qk.notifications.all }) });
}
/** ids omitted = mark all read. */
export const useMarkRead = () => useNotifWrite((ids?: string[]) => api.post("/api/notifications/read", { ids }));
export const useMuteKind = () => useNotifWrite((b: { kind: NotificationKind; muted: boolean }) => api.put("/api/notifications/muted", b));
export const useUpdatePrefs = () => useNotifWrite((b: { cell?: string; on?: boolean; digest?: "off" | "daily" | "weekly" }) => api.patch<NotificationPrefs>("/api/notifications/preferences", b));
