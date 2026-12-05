"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowDown, ArrowRight, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/cn";
import type { ActivityView as ActivityEvent } from "@/lib/app/adapters/shell";
import { useActivity } from "@/lib/hooks/activity";
import { useSession } from "@/lib/auth/session";
import { Button } from "@/components/app/atoms/Button";
import { Input, SearchInput, Select } from "@/components/app/atoms/Field";
import { Avatar, Label, Skeleton } from "@/components/app/atoms/Misc";
import { MonoId } from "@/components/app/atoms/Numbers";
import { Sheet } from "@/components/app/molecules/Overlays";
import { BackLink, Live } from "../notifications/Notifications";

const who = (e: ActivityEvent) => e.actor;
const SERVICES = ["ECL", "Leases", "Workspace", "Platform"];

export function ServiceChip({
  s,
  className,
}: {
  s: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center px-1.5 font-mono text-[0.7rem]",
        s === "ECL" ? "bg-wash text-blue" : "text-ink",
        className,
      )}
    >
      {s}
    </span>
  );
}

function csv(rows: ActivityEvent[]) {
  const q = (v: string) => `"${v.replaceAll('"', '""')}"`;
  const lines = [
    ["Timestamp (UTC)", "Actor", "Action", "Object", "Service", "IP"],
    ...rows.map((e) => [e.ts, who(e), e.action, e.object, e.service, e.ip]),
  ];
  const url = URL.createObjectURL(
    new Blob([lines.map((l) => l.map(q).join(",")).join("\n")], {
      type: "text/csv",
    }),
  );
  Object.assign(document.createElement("a"), {
    href: url,
    download: "komputy-activity.csv",
  }).click();
  URL.revokeObjectURL(url);
}

export function Activity() {
  const router = useRouter();
  const sp = useSearchParams();
  const sel = sp.get("event");
  const person = sp.get("actor") ?? "";
  const service = sp.get("service") ?? "";
  const from = sp.get("from") ?? "", to = sp.get("to") ?? "";
  const [q, setQ] = useState(sp.get("q") ?? "");
  const people = useSession().members.map((m) => m.name);
  const query = useActivity({ actor: person, service, q: sp.get("q") ?? "", from, to });
  const events = query.data?.events ?? [];
  const total = query.data?.total ?? 0;
  const rows = events;
  const active = [person, service, sp.get("q"), from || to].filter(Boolean).length;
  // Filters and the open event live in the URL so links can be shared.
  const setParam = (k: string, v: string | null) => {
    const n = new URLSearchParams(sp);
    if (v) n.set(k, v);
    else n.delete(k);
    if (k !== "event") n.delete("event");
    router.replace(`/activity${n.size ? `?${n}` : ""}`, { scroll: false });
  };
  const open = (id: string | null) => setParam("event", id);
  const ev = events.find((e) => e.id === sel);
  const th =
    "border-b border-line px-3 py-2.5 text-left font-mono text-[0.68rem] font-medium tracking-[0.05em] text-ink uppercase";

  return (
    <div className="grid gap-4">
      <header className="flex flex-wrap items-start gap-4">
        <BackLink />
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-[2rem] leading-tight tracking-[-0.03em] text-ink">
            Activity
          </h1>
          <p className="font-mono text-[0.8rem] text-body">
            Everything that happened in this workspace, newest first.
          </p>
        </div>
        <Button disabled={!rows.length} onClick={() => csv(rows)}>
          Export CSV <ArrowDown aria-hidden className="size-3.5" />
        </Button>
      </header>

      <div
        role="group"
        aria-label="Filters"
        className="flex flex-wrap items-center gap-2"
      >
        <Select
          aria-label="Person"
          value={person}
          onChange={(e) => setParam("actor", e.target.value)}
          className="w-44"
        >
          <option value="">Person: All</option>
          {[...new Set([...people, "System"])].map((p) => (
            <option key={p}>{p}</option>
          ))}
        </Select>
        <Select
          aria-label="Service"
          value={service}
          onChange={(e) => setParam("service", e.target.value)}
          className="w-36"
        >
          <option value="">Service: All</option>
          {SERVICES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </Select>
        <form
          role="search"
          onSubmit={(e) => (e.preventDefault(), setParam("q", q.trim()))}
        >
          <SearchInput
            kbd=""
            placeholder="Search action, object or person"
            value={q}
            onChange={(e) => (setQ(e.target.value), !e.target.value && setParam("q", null))}
            className="w-64"
          />
        </form>
        <Input type="date" aria-label="From date" value={from} max={to || undefined} onChange={(e) => setParam("from", e.target.value)} className="w-40" />
        <Input type="date" aria-label="To date" value={to} min={from || undefined} onChange={(e) => setParam("to", e.target.value)} className="w-40" />
        <span className="inline-flex h-9 items-center border border-line-2 px-3">
          <Live />
        </span>
      </div>

      <p className="font-mono text-[0.72rem] tracking-[0.05em] text-ink uppercase tabular-nums">
        {total.toLocaleString("en-US")} events · {active}{" "}
        {active === 1 ? "filter" : "filters"} active · {rows.length} shown
      </p>

      <div className="overflow-x-auto border border-line">
        <table className="w-full font-ui text-[0.82rem] text-ink">
          <thead className="bg-white">
            <tr>
              {[
                "Timestamp · UTC",
                "Actor",
                "Action",
                "Object",
                "Service",
                "IP",
              ].map((h) => (
                <th key={h} scope="col" className={cn(th, h === "IP" && "hidden xl:table-cell")}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((e) => {
              const on = e.id === sel;
              return (
                <tr
                  key={e.id}
                  tabIndex={0}
                  aria-selected={on}
                  onClick={() => open(e.id)}
                  onKeyDown={(k) =>
                    (k.key === "Enter" || k.key === " ") &&
                    (k.preventDefault(), open(e.id))
                  }
                  className={cn(
                    "cursor-pointer border-b border-line last:border-b-0 hover:bg-fill focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue",
                    on &&
                      "bg-wash shadow-[inset_3px_0_0_var(--color-blue)] hover:bg-wash",
                  )}
                >
                  <td className="px-3 py-2 font-mono whitespace-nowrap tabular-nums">
                    {e.ts}
                  </td>
                  <td className="px-3 py-2">
                    <span className="flex items-center gap-2.5 whitespace-nowrap">
                      {e.system ? (
                        <span
                          aria-hidden
                          className="grid size-6 place-items-center"
                        >
                          <span className="size-2 bg-tile" />
                        </span>
                      ) : (
                        <Avatar name={e.actor} size={24} tone="grey" />
                      )}
                      {who(e)}
                    </span>
                  </td>
                  <td className="px-3 py-2">{e.action}</td>
                  <td className="px-3 py-2 font-mono text-[0.78rem]">
                    {e.objectHref ? (
                      <Link
                        href={e.objectHref}
                        onClick={(x) => x.stopPropagation()}
                        className="underline underline-offset-2 hover:text-blue focus-visible:outline-2 focus-visible:outline-blue"
                      >
                        {e.object}
                      </Link>
                    ) : (
                      e.object
                    )}
                  </td>
                  <td className="px-3 py-2">
                    <ServiceChip s={e.service} />
                  </td>
                  <td className="hidden px-3 py-2 font-mono whitespace-nowrap xl:table-cell">
                    {e.ip}
                  </td>
                </tr>
              );
            })}
            {query.isPending &&
              [0, 1, 2, 3, 4].map((i) => (
                <tr key={i}>
                  <td colSpan={6} className="px-3 py-2">
                    <Skeleton className="h-5" />
                  </td>
                </tr>
              ))}
            {query.isError && (
              <tr>
                <td colSpan={6} className="px-3 py-10 text-center text-bad">
                  Couldn&apos;t load activity.{" "}
                  <button type="button" className="underline" onClick={() => query.refetch()}>Try again</button>
                </td>
              </tr>
            )}
            {query.isSuccess && !rows.length && (
              <tr>
                <td colSpan={6} className="px-3 py-10 text-center text-body">
                  No events match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {query.hasNextPage && (
        <Button
          className="justify-self-center"
          loading={query.isFetchingNextPage}
          onClick={() => query.fetchNextPage()}
        >
          Load more
        </Button>
      )}

      <EventSheet ev={ev} onClose={() => open(null)} />
    </div>
  );
}

function Json({
  obj,
  other,
  tone,
}: {
  obj: Record<string, unknown>;
  other: Record<string, unknown>;
  tone: "bad" | "ok";
}) {
  const keys = Object.keys(obj);
  return (
    <pre className="p-3 font-mono whitespace-pre-wrap break-all text-[0.72rem] leading-relaxed text-ink">
      {"{\n"}
      {keys.map((k, i) => {
        const changed = JSON.stringify(obj[k]) !== JSON.stringify(other[k]);
        return (
          <span key={k}>
            {`  "${k}": `}
            <span
              className={cn(
                changed &&
                  obj[k] !== null &&
                  (tone === "bad"
                    ? "bg-s3-wash text-bad"
                    : "bg-s1-wash text-s1-ink"),
              )}
            >
              {JSON.stringify(obj[k])}
            </span>
            {i < keys.length - 1 ? ",\n" : "\n"}
          </span>
        );
      })}
      {"}"}
    </pre>
  );
}

function EventSheet({
  ev,
  onClose,
}: {
  ev?: ActivityEvent;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);
  if (!ev) return null;
  const rows: [string, React.ReactNode][] = [
    ["Actor", ev.staff ? `${ev.actor}` : ev.actor],
    ["When", ev.when],
    ["Object", ev.object],
    ...(ev.requestId ? ([["Request ID", <MonoId key="r">{ev.requestId}</MonoId>]] as [string, React.ReactNode][]) : []),
    ["IP", ev.ip === "-" ? "- (hidden)" : `${ev.ip} (hashed)`],
  ];
  const href = ev.objectHref;
  const d = ev.before || ev.after ? { before: ev.before ?? {}, after: ev.after ?? {} } : null;
  const copy = () =>
    navigator.clipboard
      ?.writeText(location.href)
      .then(() => (setCopied(true), setTimeout(() => setCopied(false), 1500)));

  return (
    <Sheet
      open
      onOpenChange={(o) => !o && onClose()}
      width={480}
      title={
        <>
          <Label>Event</Label>
          <span className="mt-3 flex items-start justify-between gap-3">
            <span className="font-display text-[1.6rem] leading-tight font-normal tracking-[-0.02em]">
              {ev.action} <span className="break-all">{ev.object}</span>
            </span>
            <ServiceChip
              s={ev.service}
              className="mt-1 h-7 border border-line-blue px-2"
            />
          </span>
        </>
      }
      footer={
        <>
          <Button onClick={copy}>{copied ? "Copied" : "Copy link"}</Button>
          {href && (
            <Button variant="primary" href={href}>
              Open <ArrowRight aria-hidden className="size-3.5" />
            </Button>
          )}
        </>
      }
    >
      <dl className="-mx-5 -mt-5 font-ui text-sm">
        {rows.map(([k, v]) => (
          <div
            key={k}
            className="grid grid-cols-[8rem_1fr] items-center border-b border-line px-5 py-2.5"
          >
            <dt className="text-body">{k}</dt>
            <dd className="font-mono text-[0.82rem] text-ink">{v}</dd>
          </div>
        ))}
      </dl>
      {d && (
        <section aria-labelledby="h-changes" className="mt-6">
          <Label as="h3">
            <span id="h-changes">Changes</span>
          </Label>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {(["before", "after"] as const).map((side) => (
              <div key={side} className="min-w-0 border border-line-2 bg-fill">
                <p className="border-b border-line px-3 py-2 font-mono text-[0.68rem] font-medium tracking-[0.05em] text-ink uppercase">
                  {side}
                </p>
                <Json
                  obj={d[side]}
                  other={d[side === "before" ? "after" : "before"]}
                  tone={side === "before" ? "bad" : "ok"}
                />
              </div>
            ))}
          </div>
        </section>
      )}
      <section aria-labelledby="h-integrity" className="mt-6">
        <Label as="h3">
          <span id="h-integrity">Integrity</span>
        </Label>
        <p className="mt-3 flex items-center gap-2.5 border-y border-line py-3 font-ui text-sm text-ink">
          <CheckCircle2
            aria-hidden
            strokeWidth={1.75}
            className="size-5 text-s1"
          />
          Recorded in the workspace audit chain
        </p>
      </section>
    </Sheet>
  );
}
