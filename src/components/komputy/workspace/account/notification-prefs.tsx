"use client";

import { Fragment } from "react";
import { toast } from "sonner";
import { Lock } from "lucide-react";
import { SettingsRow, SettingsSection } from "@/components/blocks/dashboard/settings-section";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tooltip } from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";
import { DEFAULTS, EVENT_GROUPS, isLocked, type EventRow } from "@/lib/notify-events";
import { useNotificationPrefs, useUpdatePrefs } from "@/lib/workspace/notifications";

/** NA2 preference matrix: in app and email per event; locked cells explain why. */
export function NotificationPrefs() {
  const q = useNotificationPrefs();
  const upd = useUpdatePrefs();
  const v: Record<string, boolean> = { ...DEFAULTS, ...q.data?.matrix };
  const digest = q.data?.digest ?? "daily";
  const cell = (r: EventRow, ch: "app" | "email") => {
    const id = `${r[0]}:${ch}`, label = `${r[1]} · ${ch === "app" ? "in app" : "email"}`;
    if (isLocked(r[0], ch)) return <Tooltip content={r[4] ?? "Required"}><span className="text-content-subtle inline-flex items-center gap-1.5 text-xs"><Lock className="size-3.5" aria-hidden />On</span></Tooltip>;
    return <Switch aria-label={label} checked={v[id]} fn={(on: boolean) => upd.mutate({ cell: id, on }, { onSuccess: () => toast.success(`${label}: ${on ? "on" : "off"}`), onError: (e) => toast.error(e.message) })} />;
  };
  if (q.isPending) return <Skeleton className="h-96 w-full" />;
  if (q.isError) return <p className="text-content-subtle py-6 text-sm">{q.error.message}</p>;
  return (
    <div className="flex flex-col gap-6">
      <SettingsSection title="Notifications" description="Choose what reaches you in Komputy and by email. Security alerts are always on.">
        <div className="-mx-5 overflow-x-auto sm:-mx-6">
          <table className="w-full min-w-[520px] text-sm">
            <caption className="sr-only">Notification preferences</caption>
            <thead><tr className="text-content-subtle text-xs"><th scope="col" className="px-5 py-2.5 text-left font-medium sm:px-6">Event</th><th scope="col" className="w-24 px-4 py-2.5 text-left font-medium">In app</th><th scope="col" className="w-24 px-4 py-2.5 text-left font-medium">Email</th></tr></thead>
            <tbody>
              {EVENT_GROUPS.map(([g, rows]) => (
                <Fragment key={g}>
                  <tr><th scope="rowgroup" colSpan={3} className="bg-bg-muted text-content-subtle px-5 py-2 text-left text-xs font-medium uppercase tracking-wide sm:px-6">{g}</th></tr>
                  {rows.map((r) => (
                    <tr key={r[0]} className="border-border-subtle border-t">
                      <th scope="row" className="px-5 py-3 text-left font-normal sm:px-6"><span className="text-content-emphasis block">{r[1]}</span>{r[4] && <span className="text-content-subtle block text-xs">{r[4]}</span>}</th>
                      <td className="px-4">{cell(r, "app")}</td>
                      <td className="px-4">{cell(r, "email")}</td>
                    </tr>
                  ))}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </SettingsSection>
      <SettingsSection title="Email digest" description="Bundles everything not marked urgent into one email.">
        <SettingsRow title="Frequency" htmlFor="digest">
          <div className="w-full"><Select id="digest" value={digest} onChange={(e) => { const t = e.target.selectedOptions[0].text; upd.mutate({ digest: e.target.value as "off" | "daily" | "weekly" }, { onSuccess: () => toast.success(`Digest: ${t}`), onError: (err) => toast.error(err.message) }); }}><option value="off">Off</option><option value="daily">Daily 08:00</option><option value="weekly">Weekly Monday</option></Select></div>
        </SettingsRow>
      </SettingsSection>
    </div>
  );
}
