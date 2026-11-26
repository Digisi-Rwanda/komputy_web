import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { ActivityFeed } from "@/components/blocks/dashboard/activity-feed";
import { card } from "@/components/komputy/workspace/shared/section";
import { UPDATES } from "@/data/updates";
import { date } from "@/lib/format";
import type { AuditEvent } from "@/types/domain";

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** Last workspace events as a dub activity feed. */
export function RecentActivity({ events }: { events: AuditEvent[] }) {
  return (
    <div className={`${card} p-4`}>
      <ActivityFeed
        items={events.map((e) => ({ id: e.at + e.action, actor: { name: e.actor }, action: <>{lower(e.action)} <span className="text-content-emphasis font-mono text-xs">{e.object}</span></>, time: `${date(e.at)} ${e.at.slice(11, 16)}` }))}
      />
    </div>
  );
}

/** The two latest release notes. */
export function WhatsNew() {
  return (
    <ul className="flex flex-col gap-3">
      {UPDATES.slice(0, 2).map((u) => (
        <li key={u.id}>
          <Link href={`/updates#${u.id}`} className={`${card} hover:border-border-default flex flex-col gap-1 p-4 transition-colors`}>
            <span className="text-content-emphasis flex items-center gap-2 text-sm font-medium">{u.version} · {u.title}<Badge variant="violetGradient">New</Badge></span>
            <span className="text-content-subtle text-xs">{date(u.date)} · {u.summary}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
