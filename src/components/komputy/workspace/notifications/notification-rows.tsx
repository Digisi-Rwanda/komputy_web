"use client";

import Link from "next/link";
import { BellOff, Check, CircleCheck, FileText, TriangleAlert, UserPlus, CircleX, Inbox } from "lucide-react";
import { EmptyState } from "@/components/composed/empty-state";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { Notification } from "@/types/domain";

export const HREF: Record<string, string> = { n1: "/ecl/runs/RUN-0141/summary", n2: "/leases/register/LSE-0087/summary", n3: "/admin/services", n4: "/ecl/runs/RUN-0136/summary", n5: "/admin/members" };
const icon = (n: Notification) =>
  n.title.includes("failed") ? <CircleX className="size-4 text-content-error" /> : n.kind === "access" ? <TriangleAlert className="size-4 text-content-warning" /> : n.kind === "workspace" ? <UserPlus className="size-4" /> : n.title.includes("approved") ? <CircleCheck className="size-4 text-content-success" /> : <FileText className="size-4" />;

const iconBtn = "text-content-subtle hover:bg-bg-subtle hover:text-content-emphasis focus-visible:ring-border-emphasis inline-flex size-8 items-center justify-center rounded-lg outline-none focus-visible:ring-2";

/** Notification rows: unread dot, icon, title/meta, optional action and hover actions. */
export function NotificationRows({ items, onOpen, onRead, onMute }: { items: Notification[]; onOpen: (id: string) => void; onRead?: (id: string) => void; onMute?: (k: Notification["kind"]) => void }) {
  if (!items.length) return <EmptyState icon={Inbox} title="You're all caught up" description="Nothing new here." className="py-12" />;
  return (
    <ul className="divide-border-subtle divide-y">
      {items.map((n) => (
        <li key={n.id} className="hover:bg-bg-muted/60 group relative flex flex-wrap items-start gap-3 px-4 py-3 transition-colors sm:flex-nowrap">
          <span aria-hidden className={cn("mt-3 size-2 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-brand-600")} />
          <span className={cn("bg-bg-muted inline-flex size-8 shrink-0 items-center justify-center rounded-full", n.read ? "text-content-muted" : "text-content-default")}>{icon(n)}</span>
          <Link href={n.href ?? HREF[n.id] ?? "/notifications"} onClick={() => onOpen(n.id)} className="min-w-0 flex-1 basis-[calc(100%-5.5rem)] outline-none after:absolute after:inset-0 sm:basis-0">
            <span className={cn("block text-sm", n.read ? "text-content-subtle" : "text-content-emphasis font-medium")}>{n.title}{!n.read && <span className="sr-only"> (unread)</span>}</span>
            <span className="text-content-subtle block text-xs">{n.meta}</span>
          </Link>
          {n.action && <span className="border-border-subtle text-content-default relative z-10 ml-[5.5rem] shrink-0 self-center rounded-full border sm:ml-0 px-2 py-0.5 text-xs">{n.action}</span>}
          {(onRead || onMute) && (
            <span className="relative z-10 flex shrink-0 gap-1 self-center sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
              {onRead && !n.read && <Tooltip content="Mark read"><button type="button" aria-label={`Mark "${n.title}" read`} onClick={() => onRead(n.id)} className={iconBtn}><Check className="size-4" /></button></Tooltip>}
              {onMute && <Tooltip content="Mute this type"><button type="button" aria-label={`Mute ${n.kind} notifications`} onClick={() => onMute(n.kind)} className={iconBtn}><BellOff className="size-4" /></button></Tooltip>}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
