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
        <Dialog.Overlay className="data-[state=open]:animate-fade-in fixed inset-0 z-50 bg-scrim/40 backdrop-blur-[3px]" />
        <Dialog.Content className="bg-bg-default/95 data-[state=open]:animate-scale-in motion-reduce:animate-none fixed left-1/2 top-[14vh] z-50 w-[640px] max-w-[calc(100vw-2rem)] -translate-x-1/2 overflow-hidden rounded-[24px] shadow-overlay outline-none ring-1 ring-navy-900/[0.06] backdrop-blur-xl">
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
            <div className="border-border-subtle flex items-center gap-3 border-b px-5">
              <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-full bg-mint-100 text-brand-800"><Search className="size-4" /></span>
              <Command.Input autoFocus placeholder="Type a command or search" className="text-content-emphasis placeholder:text-content-subtle h-14 flex-1 border-0 bg-transparent p-0 text-[15px] outline-none focus:ring-0" />
              <Kbd>Esc</Kbd>
            </div>
            <Command.List className="max-h-[52vh] overflow-y-auto p-2">
              <Command.Empty className="text-content-subtle p-8 text-center text-sm">No results</Command.Empty>
              {groups.map((g) => (
                <Command.Group key={g} heading={g} className="[&_[cmdk-group-heading]]:text-content-muted [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.12em]">
                  {commands.filter((c) => c.group === g).map((c) => (
                    <Command.Item key={g + c.label} value={`${g} ${c.label}`} onSelect={() => exec(c)}
                      className="text-content-default data-[selected=true]:bg-bg-subtle data-[selected=true]:text-content-emphasis group relative flex h-11 cursor-pointer items-center gap-3 rounded-xl px-2.5 text-sm before:absolute before:left-0 before:top-1/2 before:h-5 before:w-[3px] before:-translate-y-1/2 before:rounded-r-full before:bg-transparent data-[selected=true]:before:bg-brand-500">
                      <span aria-hidden className="text-content-subtle group-data-[selected=true]:bg-pure-white group-data-[selected=true]:text-brand-700 flex size-7 shrink-0 items-center justify-center rounded-full bg-bg-muted ring-1 ring-inset ring-navy-900/5"><c.icon className="size-3.5" /></span>
                      <span className="flex-1 truncate">{c.label}{c.meta && <span className="text-content-subtle ml-2 text-xs">{c.meta}</span>}</span>
                      <CornerDownLeft aria-hidden className="text-content-subtle hidden size-3.5 group-data-[selected=true]:block" />
                    </Command.Item>
                  ))}
                </Command.Group>
              ))}
            </Command.List>
          </Command>
          <p className="border-border-subtle bg-bg-muted/60 text-content-subtle flex flex-wrap gap-x-5 gap-y-1 border-t px-5 py-2.5 text-xs">
            {[["Up/Down", "to navigate"], ["Enter", "to open"], ["Ctrl+Enter", "new tab"], ["Esc", "to close"]].map(([k, l]) => (
              <span key={k} className="inline-flex items-center gap-1.5"><kbd className="bg-pure-white rounded-full px-1.5 py-px font-sans text-[10px] font-semibold ring-1 ring-inset ring-navy-900/10">{k}</kbd>{l}</span>
            ))}
          </p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
