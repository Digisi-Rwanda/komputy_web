"use client";

import { useQueryClient, type QueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { api } from "@/lib/api/client";
import { qk } from "@/lib/query/keys";

type Data = { runId?: string } & Record<string, unknown>;
export type RealtimeEvent = { type: string; data: Data };

/** Resolves with the first realtime event matching `match`, or null after `ms` (events are hints: callers fall back). */
export function waitForEvent(match: (e: RealtimeEvent) => boolean, ms = 120_000) {
  return new Promise<RealtimeEvent | null>((resolve) => {
    const on = (ev: Event) => { const e = (ev as CustomEvent<RealtimeEvent>).detail; if (match(e)) done(e); };
    const t = setTimeout(() => done(null), ms);
    const done = (e: RealtimeEvent | null) => { clearTimeout(t); window.removeEventListener("realtime", on); resolve(e); };
    window.addEventListener("realtime", on);
  });
}

/** Event type → query keys to invalidate. Events are hints; data is always refetched from the API. */
export function keysFor(type: string, d: Data): (readonly unknown[])[] {
  if (type.startsWith("notification")) return [qk.notifications.all, qk.activity];
  if (type === "ecl.validation.updated" && d.runId) return [qk.ecl.run(d.runId), qk.ecl.validation(d.runId)];
  if ((type === "ecl.report.ready" || type === "ecl.bundle.ready") && d.runId) return [qk.ecl.reports(d.runId), qk.ecl.run(d.runId), qk.ecl.exports, qk.notifications.all];
  if ((type === "ecl.run.computed" || type === "ecl.run.failed") && d.runId) return [qk.ecl.all];
  if (type.startsWith("ecl.run.")) return d.runId ? [qk.ecl.run(d.runId), qk.ecl.runs] : [qk.ecl.all];
  if (type.startsWith("leases.import.")) return [qk.leases.imports]; // prefix covers every import detail
  if (type.startsWith("leases.close.")) return [qk.leases.close, qk.leases.journals, qk.notifications.all];
  if (type.startsWith("leases.")) return [qk.leases.all];
  if (type === "platform.support.updated" && typeof d.tenantId === "string") return [qk.platform.workspace(d.tenantId), qk.notifications.all];
  return [];
}

const TYPES = [
  "notifications.new", "ecl.run.progress", "ecl.validation.updated", "ecl.run.computed", "ecl.run.failed",
  "ecl.run.pd_preview_ready", "ecl.run.uploads_ready", "ecl.run.workbooks_ready", "ecl.report.ready", "ecl.bundle.ready",
  "leases.import.parsed", "leases.import.validated", "leases.import.progress", "leases.import.committed", "leases.close.generated", "leases.intake", "leases.report.ready",
  "platform.support.updated",
];

/** Opens the SSE stream with a one-time ticket; reconnects with backoff and resumes from Last-Event-ID. */
function connect(qc: QueryClient) {
  let es: EventSource | null = null, last: string | null = null, tries = 0, stopped = false, timer: ReturnType<typeof setTimeout> | undefined;
  const onEvent = (e: MessageEvent) => {
    last = e.lastEventId || last;
    let d: Data = {};
    try { d = JSON.parse(e.data); } catch {}
    for (const queryKey of keysFor(e.type, d)) void qc.invalidateQueries({ queryKey });
    window.dispatchEvent(new CustomEvent<RealtimeEvent>("realtime", { detail: { type: e.type, data: d } }));
  };
  const open = async () => {
    if (stopped) return;
    try {
      const { ticket } = await api.get<{ ticket: string }>("/api/realtime/ticket");
      if (stopped) return;
      // EventSource can't set headers; the API also accepts ?lastEventId.
      es = new EventSource(`/api/realtime/stream?ticket=${encodeURIComponent(ticket)}${last ? `&lastEventId=${encodeURIComponent(last)}` : ""}`, { withCredentials: true });
      es.onopen = () => { tries = 0; };
      for (const t of TYPES) es.addEventListener(t, onEvent);
      es.onmessage = onEvent;
      es.onerror = () => { es?.close(); retry(); }; // tickets are single use, so always reconnect with a fresh one
    } catch { retry(); }
  };
  const retry = () => {
    if (stopped) return;
    clearTimeout(timer);
    timer = setTimeout(open, Math.min(30_000, 1000 * 2 ** tries++));
  };
  void open();
  return () => { stopped = true; clearTimeout(timer); es?.close(); };
}

/** Mount once in the signed-in shell. */
export function useRealtime(enabled = true) {
  const qc = useQueryClient();
  useEffect(() => (enabled ? connect(qc) : undefined), [qc, enabled]);
}
