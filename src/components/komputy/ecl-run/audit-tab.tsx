"use client";

import { useState } from "react";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { download, toCsv } from "@/lib/csv";
import type { AuditEvent } from "@/types/domain";

/** Vertical audit trail: time, avatar, sentence, object id. */
export function AuditTimeline({ events }: { events: AuditEvent[] }) {
  if (!events.length)
    return (
      <p className="py-8 text-center text-sm text-content-subtle">
        No events match these filters.
      </p>
    );
  return (
    <ol className="relative flex flex-col gap-5 border-l border-border-subtle pl-6">
      {events.map((e) => (
        <li
          key={e.at + e.action}
          className="relative flex flex-col gap-1 text-sm sm:flex-row sm:items-start sm:gap-3"
        >
          <span
            aria-hidden
            className="absolute -left-[29px] top-1.5 size-2.5 rounded-full border-2 border-bg-default bg-brand-500"
          />
          <time
            dateTime={e.at}
            className="shrink-0 pt-0.5 font-mono text-xs text-content-subtle sm:w-32"
          >
            {e.at.slice(0, 16).replace("T", " ")}
          </time>
          <span
            aria-hidden
            className="hidden size-6 shrink-0 items-center justify-center rounded-full bg-bg-subtle text-[10px] font-medium text-content-default sm:inline-flex"
          >
            {e.initials}
          </span>
          <span className="min-w-0 flex-1 text-content-default">
            <span className="font-medium text-content-emphasis">{e.actor}</span>{" "}
            {e.action.charAt(0).toLowerCase() + e.action.slice(1)}{" "}
            <span className="font-mono text-xs text-content-emphasis">
              {e.object}
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}

/** R8 run audit: timeline, person/action filters, CSV export. */
export function AuditTab({
  events,
  runId,
}: {
  events: AuditEvent[];
  runId: string;
}) {
  const [person, setPerson] = useState("");
  const [action, setAction] = useState("");
  const kind = (e: AuditEvent) => e.action.split(" ")[0];
  const list = events.filter(
    (e) => (!person || e.actor === person) && (!action || kind(e) === action),
  );
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <Select
          aria-label="Person"
          value={person}
          onChange={(e) => setPerson(e.target.value)}
          className="h-8 w-40 text-sm"
        >
          <option value="">All people</option>
          {[...new Set(events.map((e) => e.actor))].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </Select>
        <Select
          aria-label="Action"
          value={action}
          onChange={(e) => setAction(e.target.value)}
          className="h-8 w-40 text-sm"
        >
          <option value="">All actions</option>
          {[...new Set(events.map(kind))].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </Select>
        <span className="ml-auto">
          <Button
            size="sm"
            variant="secondary"
            className="w-fit"
            text="Export audit log (CSV)"
            onClick={() => download(`${runId}-audit.csv`, toCsv([["At", "Actor", "Action", "Object", "Service"], ...list.map((e) => [e.at, e.actor, e.action, e.object, e.service])]))}
          />
        </span>
      </div>
      <div className="rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5 p-5">
        <AuditTimeline events={list} />
      </div>
    </div>
  );
}
