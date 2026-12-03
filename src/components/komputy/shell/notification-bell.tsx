"use client";

import Link from "next/link";
import { useState } from "react";
import { Bell } from "lucide-react";
import { Popover } from "@/components/ui/popover";
import { ToggleGroup } from "@/components/ui/toggle-group";
import { useMarkRead, useNotifications } from "@/lib/workspace/notifications";
import { cn } from "@/lib/utils";

const FILTERS = [{ value: "all", label: "All" }, { value: "runs", label: "Runs" }, { value: "leases", label: "Leases" }, { value: "access", label: "Access" }];

export function NotificationBell({ className, side, align = "end", label }: { className?: string; side?: "bottom" | "right"; align?: "start" | "end"; label?: string }) {
  const q = useNotifications();
  const mark = useMarkRead();
  const items = q.data?.items ?? [];
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState("all");
  const unread = q.data?.unread ?? 0;
  const list = items.filter((n) => kind === "all" || n.kind === kind);
  const read = (id?: string) => mark.mutate(id ? [id] : undefined);

  return (
    <Popover
      openPopover={open}
      setOpenPopover={setOpen}
      align={align}
      side={side}
      popoverContentClassName="w-[min(400px,calc(100vw-16px))] p-0"
      content={
        <div className="flex flex-col">
          <div className="flex items-center justify-between px-4 pb-2 pt-3">
            <h2 className="text-content-emphasis text-sm font-semibold">Notifications</h2>
            <button type="button" disabled={!unread} onClick={() => read()} className="text-brand-600 disabled:text-content-subtle text-xs font-medium hover:underline disabled:no-underline">
              Mark all read
            </button>
          </div>
          <div className="px-3 pb-2">
            <ToggleGroup options={FILTERS} selected={kind} selectAction={setKind} className="w-fit" />
          </div>
          <ul className="max-h-[360px] overflow-y-auto px-1.5">
            {q.isError && <li className="text-content-subtle px-3 py-8 text-center text-sm">{q.error.message}</li>}
            {!q.isError && list.length === 0 && <li className="text-content-subtle px-3 py-8 text-center text-sm">Nothing here yet</li>}
            {list.map((n) => (
              <li key={n.id}>
                <Link href={n.href ?? "/notifications"} onClick={() => { read(n.id); setOpen(false); }} className="hover:bg-bg-subtle flex gap-3 rounded-xl px-2.5 py-2.5 transition-colors">
                  <span aria-hidden className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-brand")} />
                  <span className="min-w-0 flex-1">
                    <span className={cn("block text-sm", n.read ? "text-content-default" : "text-content-emphasis font-medium")}>{n.title}</span>
                    <span className="text-content-subtle block text-xs">{n.meta}</span>
                  </span>
                  {n.action && <span className="text-brand-600 shrink-0 self-center text-xs font-medium">{n.action}</span>}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/notifications" onClick={() => setOpen(false)} className="border-border-subtle text-content-default hover:text-content-emphasis border-t px-4 py-3 text-sm font-medium">
            View all notifications
          </Link>
        </div>
      }
    >
      <button type="button" aria-label={`Notifications, ${unread} unread`} className={cn("relative", className)}>
        <Bell className="size-4 shrink-0" />
        {label && <span className="truncate text-sm">{label}</span>}
        {unread > 0 && (
          <span aria-hidden className="bg-brand-500 absolute right-0.5 top-0.5 flex min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold leading-4 text-navy-950 ring-2 ring-bg-default">{unread}</span>
        )}
      </button>
    </Popover>
  );
}
