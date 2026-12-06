"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as M from "@radix-ui/react-dropdown-menu";
import { Bell, Check, Keyboard, LogOut, Plus, User } from "lucide-react";
import { cn } from "@/lib/cn";
import { useSession } from "@/lib/auth/session";
import { useCurrentWorkspace, useMyWorkspaces, useSwitchWorkspace } from "@/lib/hooks/shell";
import { Avatar } from "../atoms/Misc";
import { Floating } from "../atoms/Frame";
import { Kbd } from "../atoms/Numbers";
import { Tooltip } from "../atoms/Tooltip";

const ITEM = "flex h-9 cursor-default items-center gap-3 px-4 font-ui text-sm text-ink outline-none data-highlighted:bg-wash data-disabled:text-subtle";
const SEG = "flex h-8 flex-1 items-center justify-center border-r border-line-2 font-mono text-[0.68rem] tracking-[0.05em] uppercase outline-none last:border-r-0 data-[state=checked]:bg-tile data-[state=checked]:text-white data-disabled:text-subtle data-highlighted:outline-2 data-highlighted:-outline-offset-2 data-highlighted:outline-blue";

/** Avatar → profile menu (P05). `onShortcuts` opens the shortcut hint panel. */
export function UserMenu({ onShortcuts, side = "bottom", className }: { onShortcuts: () => void; side?: "bottom" | "right"; className?: string }) {
  const router = useRouter();
  const session = useSession();
  const me = session.user;
  const workspace = useCurrentWorkspace();
  const workspaces = useMyWorkspaces().map((m) => m.workspace);
  const switchTo = useSwitchWorkspace();
  const signOut = async () => { await session.signOut(); router.push("/sign-in"); };
  return (
    <M.Root>
      <M.Trigger aria-label={`Account menu for ${me.name}`} className={cn("outline-blue focus-visible:outline-2 focus-visible:outline-offset-2 data-[state=open]:outline-2 data-[state=open]:outline-offset-2", className)}>
        <Avatar name={me.name} size={32} className="ring-1 ring-white/30" />
      </M.Trigger>
      <M.Portal>
        <M.Content side={side} align="end" sideOffset={8} className="z-[60] w-[280px] outline-none motion-safe:animate-pop-in">
          <Floating className="py-1">
            <div className="flex items-start gap-3 border-b border-line px-4 py-3">
              <Avatar name={me.name} size={40} />
              <div className="min-w-0 flex-1 font-ui">
                <p className="truncate text-sm font-medium text-ink">{me.name}</p>
                <p className="truncate text-xs text-body">{me.email}</p>
              </div>
              <div className="grid justify-items-end gap-1 font-mono text-[0.6rem] tracking-[0.05em] uppercase">
                {workspace.role && <span className="border border-line-2 bg-fill px-1.5 py-0.5 text-ink">{workspace.role}</span>}
                <span className="text-subtle">WS · {workspace.short}</span>
              </div>
            </div>
            <div className="py-1">
              <M.Item asChild className={ITEM}><Link href="/account"><User strokeWidth={1.5} className="size-4" />Account</Link></M.Item>
              <M.Item asChild className={ITEM}><Link href="/notifications?prefs=1"><Bell strokeWidth={1.5} className="size-4" />Notification preferences</Link></M.Item>
              <M.Item className={ITEM} onSelect={onShortcuts}><Keyboard strokeWidth={1.5} className="size-4" /><span className="flex-1">Keyboard shortcuts</span><Kbd>?</Kbd></M.Item>
            </div>
            <M.Separator className="h-px bg-line" />
            <div className="px-4 py-3">
              <M.Label className="mb-2 font-ui text-sm text-ink">Appearance</M.Label>
              <M.RadioGroup value="light" className="flex border border-line-2">
                <M.RadioItem value="light" className={SEG} onSelect={(e) => e.preventDefault()}>Light</M.RadioItem>
                {["Dark", "System"].map((t) => (
                  <Tooltip key={t} content={`${t} theme is coming soon`} side="bottom">
                    <M.RadioItem value={t.toLowerCase()} disabled className={SEG}>{t}</M.RadioItem>
                  </Tooltip>
                ))}
              </M.RadioGroup>
            </div>
            <M.Separator className="h-px bg-line" />
            <M.Group className="py-1">
              <M.Label className="px-4 pt-2 pb-1 font-ui text-sm text-ink">Switch workspace</M.Label>
              {workspaces.map((w) => (
                <M.Item key={w.id} className={cn(ITEM, "relative pl-6", w.id === workspace.id && "before:absolute before:inset-y-1.5 before:left-4 before:w-0.5 before:bg-blue")} onSelect={() => w.id !== workspace.id && switchTo(w.id)}>
                  <span className="flex-1 truncate">{w.name}</span>
                  {w.id === workspace.id && <Check aria-label="current" strokeWidth={2} className="size-4 text-blue" />}
                </M.Item>
              ))}
              <M.Item className={ITEM} onSelect={() => router.push("/new-workspace")}><Plus strokeWidth={1.5} className="size-4" />New workspace</M.Item>
            </M.Group>
            <M.Separator className="h-px bg-line" />
            <M.Item className={cn(ITEM, "my-1")} onSelect={signOut}><LogOut strokeWidth={1.5} className="size-4" />Sign out</M.Item>
          </Floating>
        </M.Content>
      </M.Portal>
    </M.Root>
  );
}
