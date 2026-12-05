"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import * as D from "@radix-ui/react-dialog";
import { Command, useCommandState } from "cmdk";
import { Bell, BarChart3, FileText, GitCompare, Lock, ScrollText, Search, SquarePlus, Users, BookOpen, LayoutGrid, CornerDownLeft } from "lucide-react";
import { useRecentRuns } from "@/lib/hooks/shell";
import { Floating } from "../atoms/Frame";
import { Kbd } from "../atoms/Numbers";
import { STATUS, StatusChip, type Status } from "../atoms/StatusChip";
import { Overlay } from "../molecules/Overlays";

type Icon = React.ComponentType<{ className?: string; strokeWidth?: number }>;
type Entry = { id: string; label: string; icon: Icon; href?: string; hint?: React.ReactNode; sub?: string; keywords?: string[] };

const ACTIONS: Entry[] = [
  { id: "a-new-run", label: "New ECL run", icon: SquarePlus, href: "/ecl/runs/new" },
  { id: "a-new-lease", label: "New lease", icon: Lock, href: "/leases/new" },
  { id: "a-invite", label: "Invite member", icon: Users, href: "/admin/members?invite=1", hint: <span className="flex gap-1"><Kbd>G</Kbd><Kbd>I</Kbd></span> },
  { id: "a-report", label: "Generate report", icon: BarChart3, href: "/ecl/reports" },
];
const PAGES: Entry[] = [
  { id: "p-hub", label: "Product Hub", icon: LayoutGrid, href: "/hub", hint: "Workspace › Hub" },
  { id: "p-ecl", label: "ECL overview", icon: FileText, href: "/ecl", hint: "ECL › Overview" },
  { id: "p-runs", label: "ECL runs", icon: FileText, href: "/ecl/runs", hint: "ECL › Runs" },
  { id: "p-results", label: "Results explorer", icon: BarChart3, href: "/ecl/results", hint: "ECL › Results" },
  { id: "p-compare", label: "Compare runs", icon: GitCompare, href: "/ecl/compare", hint: "ECL › Compare" },
  { id: "p-leases", label: "Lease register", icon: BookOpen, href: "/leases", hint: "Leases › Register" },
  { id: "p-audit", label: "Audit log", icon: ScrollText, href: "/activity", hint: "Workspace › Activity" },
  { id: "p-notif", label: "Notifications", icon: Bell, href: "/notifications", hint: "Workspace › Notifications" },
];
const HREF = new Map<string, string | undefined>([...ACTIONS, ...PAGES].map((e) => [e.id, e.href] as const));

const ITEM = "relative flex h-9 cursor-default items-center gap-3 px-3 font-ui text-sm text-ink data-[selected=true]:bg-wash data-[selected=true]:before:absolute data-[selected=true]:before:inset-y-0 data-[selected=true]:before:left-0 data-[selected=true]:before:w-0.5 data-[selected=true]:before:bg-blue";
const GROUP = "px-2 pb-1 [&_[cmdk-group-heading]]:flex [&_[cmdk-group-heading]]:items-center [&_[cmdk-group-heading]]:gap-2 [&_[cmdk-group-heading]]:px-1 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[0.66rem] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:tracking-[0.08em] [&_[cmdk-group-heading]]:text-ink [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:before:size-1.5 [&_[cmdk-group-heading]]:before:bg-blue";

function Count() {
  const n = useCommandState((s) => s.filtered.count);
  return <span className="ml-auto">{n} results</span>;
}

/** ⌘K palette (P05). Controlled by the shell. */
export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const router = useRouter();
  const [value, setValue] = useState("a-new-run");
  const RUNS = useRecentRuns();
  const go = (id: string, newTab = false) => {
    const href = HREF.get(id) ?? (RUNS.some((r) => r.id === id) ? `/ecl/runs/${id}` : undefined);
    onOpenChange(false);
    if (!href) return;
    if (newTab) window.open(href, "_blank", "noopener");
    else router.push(href);
  };
  const row = (e: Entry) => (
    <Command.Item key={e.id} value={e.id} keywords={[e.label, ...(e.keywords ?? [])]} onSelect={() => go(e.id)} className={ITEM}>
      <e.icon strokeWidth={1.5} className="size-4 text-body" />
      <span className="flex-1">{e.label}</span>
      <span className="font-mono text-[0.68rem] text-subtle in-data-[selected=true]:hidden">{e.hint}</span>
      <CornerDownLeft aria-hidden strokeWidth={1.5} className="hidden size-4 text-blue in-data-[selected=true]:block" />
    </Command.Item>
  );
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <D.Portal>
        <Overlay />
        <D.Content aria-describedby={undefined} className="fixed top-[12vh] left-1/2 z-50 w-[calc(100vw-2rem)] max-w-[640px] -translate-x-1/2 outline-none">
          <D.Title className="sr-only">Command palette</D.Title>
          <Floating className="motion-safe:animate-pop-in">
            <Command
              label="Command palette"
              value={value}
              onValueChange={setValue}
              loop
              onKeyDown={(e) => {
                if (e.key !== "Enter" || !(e.metaKey || e.ctrlKey)) return;
                e.preventDefault();
                go(value, true);
              }}
            >
              <div className="flex h-14 items-center gap-3 border-b border-line px-4">
                <Search aria-hidden strokeWidth={1.5} className="size-[18px] text-body" />
                <Command.Input placeholder="Type a command or search…" className="h-full flex-1 bg-transparent font-ui text-[0.95rem] text-ink outline-none placeholder:text-subtle" />
                <Kbd>ESC</Kbd>
              </div>
              <Command.List className="max-h-[min(60vh,460px)] overflow-y-auto pb-2">
                <Command.Empty className="px-5 py-8 text-center font-ui text-sm text-subtle">No commands or pages match.</Command.Empty>
                <Command.Group heading="Actions" className={GROUP}>{ACTIONS.map(row)}</Command.Group>
                {RUNS.length > 0 && <Command.Group heading="Runs" className={GROUP}>
                  {RUNS.map((r) => (
                    <Command.Item key={r.id} value={r.id} keywords={[r.ref, r.name]} onSelect={() => go(r.id)} className={ITEM}>
                      <FileText strokeWidth={1.5} className="size-4 text-body" />
                      <span className="w-20 font-mono text-[0.8rem]">{r.ref}</span>
                      <span className="flex-1 truncate text-body">{r.name}</span>
                      {(r.status.replaceAll("-", "_") in STATUS) && <StatusChip status={r.status.replaceAll("-", "_") as Status} />}
                    </Command.Item>
                  ))}
                </Command.Group>}
                <Command.Group heading="Pages" className={GROUP}>{PAGES.map(row)}</Command.Group>
              </Command.List>
              <div className="flex items-center gap-4 border-t border-line px-4 py-2.5 font-mono text-[0.64rem] tracking-[0.05em] text-body uppercase tabular-nums">
                <span className="flex items-center gap-1.5"><Kbd>↑</Kbd><Kbd>↓</Kbd> Navigate</span>
                <span className="flex items-center gap-1.5"><Kbd>↵</Kbd> Open</span>
                <span className="flex items-center gap-1.5"><Kbd>Ctrl+↵</Kbd> New tab</span>
                <span className="flex items-center gap-1.5"><Kbd>Esc</Kbd> Close</span>
                <Count />
              </div>
            </Command>
          </Floating>
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
