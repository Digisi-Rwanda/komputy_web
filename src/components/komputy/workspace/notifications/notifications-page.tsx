"use client";

import { useState } from "react";
import { toast } from "sonner";
import { PageShell } from "@/components/komputy/shared/page-shell";
import { LinkButton } from "@/components/komputy/workspace/shared/link-button";
import { NotificationRows } from "@/components/komputy/workspace/notifications/notification-rows";
import { card } from "@/components/komputy/workspace/shared/section";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup } from "@/components/ui/toggle-group";
import { useMarkRead, useMuteKind, useNotifications } from "@/lib/workspace/notifications";
import type { NotificationKind } from "@/lib/workspace/types";

const group = (iso: string) => { const d = Math.floor((Date.now() - Date.parse(iso.slice(0, 10))) / 864e5); return d <= 0 ? "Today" : d === 1 ? "Yesterday" : "Earlier"; };
const KINDS = ["all", "runs", "leases", "access", "workspace"];

/** Full list grouped Today / Yesterday / Earlier with filters, mark read and mute (NA1.2). */
export function NotificationsPage() {
  const q = useNotifications();
  const items = q.data?.items ?? [];
  const muted: string[] = q.data?.muted ?? [];
  const mark = useMarkRead();
  const mute = useMuteKind();
  const [kind, setKind] = useState("all");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const unread = items.filter((x) => !x.read).length;
  const markRead = (id: string) => mark.mutate([id]);
  const toggleMute = (k: string) => mute.mutate({ kind: k as NotificationKind, muted: !muted.includes(k) }, { onError: (e) => toast.error(e.message) });
  const list = items.filter((x) => (kind === "all" || x.kind === kind) && (!unreadOnly || !x.read) && !muted.includes(x.kind));
  const groups = ["Today", "Yesterday", "Earlier"].map((g) => [g, list.filter((x) => group(x.at) === g)] as const).filter(([, l]) => l.length);

  return (
    <PageShell title="Notifications" breadcrumbs={[{ name: "Notifications" }]}
      actions={<div className="flex gap-2"><Button variant="secondary" className="h-8 w-fit" text="Mark all read" disabled={!unread} onClick={() => mark.mutate(undefined, { onSuccess: () => toast.success("All marked read"), onError: (e) => toast.error(e.message) })} /><LinkButton href="/account/notifications" text="Preferences" variant="outline" /></div>}>
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-4">
          <ToggleGroup options={KINDS.map((k) => ({ value: k, label: k === "all" ? "All" : k }))} selected={kind} selectAction={setKind} />
          <label className="text-content-default flex items-center gap-2 text-sm"><Switch checked={unreadOnly} fn={setUnreadOnly} aria-label="Unread only" />Unread only</label>
        </div>
        {muted.length > 0 && (
          <p className="text-content-subtle text-xs">Muted: {muted.join(", ")} · {muted.map((k) => <button key={k} type="button" className="text-content-emphasis mr-2 underline-offset-2 hover:underline" onClick={() => toggleMute(k)}>Unmute {k}</button>)}</p>
        )}
        {q.isError ? <div className={card}><p className="text-content-subtle px-4 py-12 text-center text-sm">{q.error.message}</p></div> : groups.length === 0 ? <div className={card}><NotificationRows items={[]} onOpen={() => {}} /></div> : groups.map(([g, l]) => (
          <section key={g} className="flex flex-col gap-2">
            <h2 className="text-content-subtle text-xs font-medium uppercase tracking-wide">{g}</h2>
            <div className={`${card} overflow-hidden`}>
              <NotificationRows items={[...l]} onOpen={markRead} onRead={markRead} onMute={(k) => { toggleMute(k); toast(`Muted ${k} notifications`, { action: { label: "Undo", onClick: () => toggleMute(k) } }); }} />
            </div>
          </section>
        ))}
      </div>
    </PageShell>
  );
}
