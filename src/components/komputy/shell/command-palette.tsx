"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Command } from "cmdk";
import { ArrowRightLeft, CornerDownLeft, FileText, Plus, Search, User, type LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Kbd } from "@/components/ui/kbd";
import { useSession } from "@/lib/auth/session";

type Cmd = { group: string; label: string; href?: string; run?: () => void; icon: LucideIcon; meta?: string };
type Can = "ecl" | "leases" | "admin" | "staff" | null;

const PAGES: [string, string, Can][] = [
  ["Product Hub", "/hub", null], ["ECL overview", "/ecl", "ecl"], ["ECL runs", "/ecl/runs", "ecl"],
  ["Lease register", "/leases/register", "leases"], ["Month end close", "/leases/close", "leases"],
  ["Workspace admin", "/admin/overview", "admin"], ["Members", "/admin/members", "admin"], ["Audit log", "/admin/audit-log", "admin"],
  ["Notifications", "/notifications", null], ["Account settings", "/account/profile", null], ["Security", "/account/security", null],
  ["Platform console", "/platform", "staff"],
];

/** Cmd+K palette: actions, pages, people and workspaces this role can reach. Cmd+Enter opens in a new tab. */
export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const router = useRouter();
  const s = useSession();
  const has = (svc: "ecl" | "leases") => s.workspace.entitlements.some((e) => e.service === svc && ["active", "trial"].includes(e.state));
  const isAdmin = s.role === "owner" || s.role === "admin" || s.role === "staff";
  const ok = (k: Can) => k === null || (k === "admin" ? isAdmin : k === "staff" ? s.role === "staff" : has(k));

  const commands: Cmd[] = [
    ...(ok("ecl") ? [{ group: "Actions", label: "New ECL run", href: "/ecl/runs/new", icon: Plus }] : []),
    ...(ok("leases") ? [{ group: "Actions", label: "New lease", href: "/leases/new", icon: Plus }] : []),
    ...(ok("admin") ? [{ group: "Actions", label: "Invite member", href: "/admin/members?invite=1", icon: Plus }] : []),
    ...PAGES.filter(([, , k]) => ok(k)).map(([label, href]) => ({ group: "Pages", label, href, icon: FileText })),
    ...(isAdmin ? s.members.map((m) => ({ group: "People", label: m.name, meta: m.email, href: `/admin/members?q=${encodeURIComponent(m.email)}`, icon: User })) : []),
    ...s.workspaces.filter((w) => w.id !== s.workspace.id).map((w) => ({
      group: "Switch workspace", label: w.name, meta: w.country, icon: ArrowRightLeft,
      run: () => { s.setWorkspace(w.id, "/hub").then((next) => { toast.success(`Switched to ${w.name}`, { description: "No new sign in needed." }); router.push(next); }, (e: Error) => toast.error(e.message)); },
    })),
  ];
  const groups = [...new Set(commands.map((c) => c.group))];
  const exec = (c: Cmd, newTab = false) => {
    onOpenChange(false);
    if (c.run) return c.run();
    if (c.href) newTab ? window.open(c.href, "_blank", "noopener") : router.push(c.href);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="data-[state=open]:animate-fade-in fixed inset-0 z-50 bg-scrim/60 backdrop-blur-[2px]" />
        <Dialog.Content className="border-border-subtle bg-bg-default data-[state=open]:animate-scale-in fixed left-1/2 top-[14vh] z-50 w-[600px] max-w-[calc(100vw-2rem)] -translate-x-1/2 overflow-hidden rounded-xl border shadow-2xl outline-none">
          <Dialog.Title className="sr-only">Command palette</Dialog.Title>
          <Dialog.Description className="sr-only">Search pages, people and workspaces, or run an action</Dialog.Description>
          <Command
            loop
            onKeyDown={(e) => {
              if (e.key !== "Enter" || !(e.metaKey || e.ctrlKey)) return;
              e.preventDefault();
              const v = document.querySelector<HTMLElement>("[cmdk-item][data-selected=true]")?.dataset.value;
              const c = commands.find((x) => `${x.group} ${x.label}`.toLowerCase() === v?.toLowerCase());
              if (c) exec(c, true);
            }}
          >
            <div className="border-border-subtle flex items-center gap-3 border-b px-4">
              <Search aria-hidden className="text-content-subtle size-4" />
              <Command.Input autoFocus placeholder="Type a command or search" className="text-content-emphasis placeholder:text-content-subtle h-12 flex-1 border-0 bg-transparent p-0 text-sm outline-none focus:ring-0" />
              <Kbd>Esc</Kbd>
            </div>
            <Command.List className="max-h-[50vh] overflow-y-auto p-1.5">
              <Command.Empty className="text-content-subtle p-8 text-center text-sm">No results</Command.Empty>
              {groups.map((g) => (
                <Command.Group key={g} heading={g} className="[&_[cmdk-group-heading]]:text-content-subtle [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-2.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium">
                  {commands.filter((c) => c.group === g).map((c) => (
                    <Command.Item key={g + c.label} value={`${g} ${c.label}`} onSelect={() => exec(c)}
                      className="text-content-default data-[selected=true]:bg-brand-50 data-[selected=true]:text-brand-700 group flex h-9 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-sm">
                      <c.icon className="size-4 shrink-0 opacity-70" aria-hidden />
                      <span className="flex-1 truncate">{c.label}{c.meta && <span className="text-content-subtle ml-2 text-xs">{c.meta}</span>}</span>
                      <CornerDownLeft aria-hidden className="hidden size-3.5 group-data-[selected=true]:block" />
                    </Command.Item>
                  ))}
                </Command.Group>
              ))}
            </Command.List>
          </Command>
          <p className="border-border-subtle text-content-subtle flex flex-wrap gap-x-4 gap-y-1 border-t px-4 py-2 text-xs">
            <span>Up/Down to navigate</span><span>Enter to open</span><span>Cmd+Enter for a new tab</span><span>Esc to close</span>
          </p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
