"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronRight,
  Download,
  FileText,
  KeyRound,
  TriangleAlert,
  Undo2,
  UserPlus,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/cn";
import type { NotificationKind, PrefsView } from "@/lib/app/adapters/shell";
import { useMarkRead, useMute, useNotificationPrefs, useNotifications, useSavePref } from "@/lib/hooks/notifications";
import { Button } from "@/components/app/atoms/Button";
import { Checkbox, Switch } from "@/components/app/atoms/Field";
import { Label } from "@/components/app/atoms/Misc";
import { Segmented } from "@/components/app/molecules/Controls";
import { Sheet } from "@/components/app/molecules/Overlays";
import { Skeleton } from "@/components/app/atoms/Misc";
const ICON = {
  file: FileText,
  download: Download,
  check: CheckCircle2,
  warn: TriangleAlert,
  user: UserPlus,
  x: XCircle,
  key: KeyRound,
  undo: Undo2,
};
const TONE = {
  blue: "bg-wash text-blue",
  ok: "bg-s1-wash text-s1",
  warn: "bg-s2-wash text-s2",
  bad: "bg-s3-wash text-bad",
};
const KINDS: NotificationKind[] = ["runs", "leases", "access", "workspace", "security"];
const GROUPS = [
  ["today", "Today"],
  ["yesterday", "Yesterday"],
  ["earlier", "Earlier"],
] as const;

export function BackLink({ href = "/hub" }: { href?: string }) {
  return (
    <Link
      href={href}
      aria-label="Back"
      className="grid size-11 shrink-0 place-items-center border border-line-2 bg-white hover:border-ink focus-visible:outline-2 focus-visible:outline-blue"
    >
      <ArrowLeft strokeWidth={1.5} className="size-5" />
    </Link>
  );
}

export function Live() {
  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-[0.72rem] tracking-[0.05em] text-ink uppercase">
      <span aria-hidden className="size-2 bg-s1 motion-safe:animate-pulse" />
      Live
    </span>
  );
}

export function Notifications() {
  const router = useRouter();
  const prefsOpen = useSearchParams().get("prefs") === "1";
  const q = useNotifications();
  const items = q.data?.items ?? [];
  const markRead = useMarkRead();
  const [kind, setKind] = useState<"all" | NotificationKind>("all");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [sheet, setSheet] = useState(prefsOpen);

  const shown = items.filter(
    (n) => (kind === "all" || n.kind === kind) && (!unreadOnly || n.unread),
  );
  const unread = q.data?.unread ?? 0;
  const setPrefs = (o: boolean) => {
    setSheet(o);
    if (!o && prefsOpen) router.replace("/notifications", { scroll: false });
  };
  const open = (id: string, unreadRow: boolean, href?: string) => () => {
    if (unreadRow) markRead.mutate([id]);
    if (href) router.push(href);
  };

  return (
    <div className="grid max-w-3xl gap-5">
      <header className="flex flex-wrap items-start gap-4">
        <BackLink />
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-[2rem] leading-tight tracking-[-0.03em] text-ink">
            Notifications
          </h1>
          <p className="font-ui text-sm text-body">
            Runs, leases, access and workspace updates for you.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            disabled={!unread}
            loading={markRead.isPending && !markRead.variables}
            onClick={() => markRead.mutate(undefined)}
          >
            Mark all read
          </Button>
          <Button
            className="border-line-blue bg-wash text-blue"
            onClick={() => setPrefs(true)}
          >
            Preferences
          </Button>
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <Segmented
          label="Filter notifications"
          value={kind}
          onChange={setKind}
          items={[
            { value: "all" as const, label: "All", count: items.length },
            ...KINDS.map((k) => ({
              value: k,
              label: k,
              count: items.filter((n) => n.kind === k).length,
            })).filter((k) => k.count || k.value !== "security"),
          ]}
        />
        <label className="inline-flex items-center gap-2.5 font-ui text-sm text-ink">
          <Switch
            checked={unreadOnly}
            onChange={setUnreadOnly}
            label="Unread only"
          />
          <span aria-hidden>Unread only</span>
        </label>
        <Live />
      </div>

      {GROUPS.map(([g, title]) => {
        const rows = shown.filter((n) => n.group === g);
        if (!rows.length) return null;
        return (
          <section key={g} aria-labelledby={`g-${g}`}>
            <Label as="h2" className="w-full border-b border-line pb-2">
              <span id={`g-${g}`}>{title}</span>
            </Label>
            <ul>
              {rows.map((n) => {
                const I = ICON[n.icon];
                return (
                  <li
                    key={n.id}
                    className="flex items-center gap-4 border-b border-line py-3 font-ui"
                  >
                    <span
                      aria-label={n.unread ? "Unread" : "Read"}
                      role="img"
                      className={cn(
                        "size-2 shrink-0",
                        n.unread ? "bg-blue" : "bg-line-2",
                      )}
                    />
                    <span
                      aria-hidden
                      className={cn(
                        "grid size-10 shrink-0 place-items-center",
                        TONE[n.tone],
                      )}
                    >
                      <I strokeWidth={1.5} className="size-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className={cn(
                          "truncate text-[0.95rem] text-ink",
                          n.unread && "font-medium",
                        )}
                      >
                        {n.title}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-body">
                        {n.sub}
                      </p>
                    </div>
                    {n.action ? (
                      <Button
                        size="sm"
                        className="bg-fill"
                        onClick={open(n.id, n.unread, n.href)}
                      >
                        {n.action}
                      </Button>
                    ) : n.href ? (
                      <Link
                        href={n.href}
                        onClick={() => n.unread && markRead.mutate([n.id])}
                        aria-label={`Open: ${n.title}`}
                        className="grid size-8 place-items-center text-body hover:text-ink focus-visible:outline-2 focus-visible:outline-blue"
                      >
                        <ChevronRight strokeWidth={1.5} className="size-4" />
                      </Link>
                    ) : n.unread ? (
                      <button
                        type="button"
                        aria-label={`Mark read: ${n.title}`}
                        onClick={() => markRead.mutate([n.id])}
                        className="grid size-8 place-items-center text-body hover:text-ink focus-visible:outline-2 focus-visible:outline-blue"
                      >
                        <Check strokeWidth={1.5} className="size-4" />
                      </button>
                    ) : (
                      <span className="w-8" />
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      {q.isPending && <div className="grid gap-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-14" />)}</div>}
      {q.isError && (
        <p className="py-8 text-center font-ui text-sm text-bad">
          Couldn&apos;t load notifications. <button type="button" className="underline" onClick={() => q.refetch()}>Try again</button>
        </p>
      )}
      {q.isSuccess && !shown.length && (
        <p className="py-8 text-center font-ui text-sm text-body">
          You&apos;re all caught up.
        </p>
      )}

      <p className="font-mono text-[0.72rem] tracking-[0.05em] text-body uppercase tabular-nums">
        Showing{" "}
        <b className="font-medium text-ink">
          {shown.length} of {items.length}
        </b>{" "}
        · Notifications are kept for 90 days
      </p>

      <Preferences open={sheet} onOpenChange={setPrefs} />
    </div>
  );
}

function Preferences({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const q = useNotificationPrefs();
  const save = useSavePref();
  const mute = useMute();
  const [saved, setSaved] = useState(0);
  const p: PrefsView | undefined = q.data;
  const cell = "w-20 border-l border-line text-center";
  const flip = (c: string, on: boolean) => save.mutate({ cell: c, on }, { onSuccess: () => setSaved((n) => n + 1) });

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      width={460}
      title={
        <span className="font-display text-2xl font-normal tracking-[-0.02em]">
          Notification preferences
        </span>
      }
      description="Choose where each event reaches you."
      footer={
        saved > 0 ? (
          <p
            key={saved}
            className="mr-auto inline-flex items-center gap-2 font-mono text-[0.72rem] tracking-[0.05em] text-ink uppercase motion-safe:animate-pop-in"
            role="status"
          >
            <span className="grid size-5 place-items-center rounded-full bg-s1 text-white">
              <Check aria-hidden strokeWidth={3} className="size-3" />
            </span>
            Saved
          </p>
        ) : (
          <p className="mr-auto font-ui text-xs text-body">Changes save automatically.</p>
        )
      }
    >
      {!p ? (
        <div className="grid gap-2">{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-9" />)}</div>
      ) : (
        <>
          <table className="-mx-5 -mt-5 w-[calc(100%+2.5rem)] border-b border-line font-ui text-sm">
            <thead>
              <tr className="border-b border-line font-mono text-[0.68rem] tracking-[0.05em] text-ink uppercase">
                <th scope="col" className="px-5 py-3 text-left font-medium">
                  Event
                </th>
                <th scope="col" className={cn(cell, "font-medium")}>
                  In app
                </th>
                <th scope="col" className={cn(cell, "font-medium")}>
                  Email
                </th>
              </tr>
            </thead>
            {p.groups.map((g) => (
              <tbody key={g.group}>
                <tr>
                  <th colSpan={3} scope="colgroup" className="px-5 pt-4 pb-1 text-left">
                    <Label>{g.group}</Label>
                  </th>
                </tr>
                {g.rows.map((r) => (
                  <tr key={r.id} className="border-b border-line last:border-b-0">
                    <th scope="row" className="py-2.5 pr-3 pl-9 text-left font-normal text-ink">
                      {r.label}
                      {r.note && <span className="block text-xs text-subtle">{r.note}</span>}
                    </th>
                    {([["in app", r.app], ["email", r.email]] as const).map(([ch, c]) => (
                      <td key={ch} className={cell}>
                        <Checkbox
                          aria-label={`${r.label} by ${ch}`}
                          checked={c.on}
                          disabled={c.locked || save.isPending}
                          onChange={() => flip(c.cell, !c.on)}
                          className="inline-flex align-middle"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
          <Label as="h3" className="mt-5">
            Email digest
          </Label>
          <Segmented
            label="Email digest"
            className="mt-2"
            value={p.digest}
            onChange={(digest) => save.mutate({ digest }, { onSuccess: () => setSaved((n) => n + 1) })}
            items={[
              { value: "off" as const, label: "Instant" },
              { value: "daily" as const, label: "Daily" },
              { value: "weekly" as const, label: "Weekly" },
            ]}
          />
          <Label as="h3" className="mt-5">
            Mute in app
          </Label>
          <ul className="mt-2">
            {p.muted.map((m) => (
              <li
                key={m.kind}
                className="flex items-center justify-between border-b border-line py-2.5 pl-4 font-ui text-sm text-ink last:border-b-0"
              >
                {m.name}
                <Switch
                  label={`Mute ${m.name}`}
                  checked={m.muted}
                  disabled={mute.isPending}
                  onChange={(v) => mute.mutate({ kind: m.kind, muted: v }, { onSuccess: () => (setSaved((n) => n + 1), q.refetch()) })}
                />
              </li>
            ))}
          </ul>
        </>
      )}
    </Sheet>
  );
}
