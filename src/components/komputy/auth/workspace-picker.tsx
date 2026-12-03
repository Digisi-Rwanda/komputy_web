"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { service } from "@/lib/services";
import { cn } from "@/lib/utils";
import { useSession } from "@/lib/auth/session";
import { useMyWorkspaces } from "@/lib/workspace/workspace";
import { toast } from "sonner";
import { AuthCard, authLink, FormAlert } from "./auth-card";

const ROLE = { owner: "Owner", admin: "Admin", member: "Member" } as const;
const STATE = { active: ["green", "Active"], trial: ["amber", "Trial"] } as const;

/** Searchable workspace cards (radio), service chips with state, remember choice, sign out. */
export function WorkspacePicker({ next = "/hub", error }: { next?: string; error?: string }) {
  const router = useRouter();
  const { user, workspace, setWorkspace, signOut } = useSession();
  const mine = useMyWorkspaces().data ?? [];
  const workspaces = mine.map((m) => m.workspace);
  const roleOf = (id: string) => mine.find((m) => m.workspace.id === id)?.workspaceRole ?? "member";
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(workspace.id);
  const list = workspaces.filter((w) => w.name.toLowerCase().includes(q.toLowerCase()));
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true);
    try { router.push(await setWorkspace(sel, next.startsWith("/") ? next : "/hub")); }
    catch (er) { toast.error((er as Error).message); setBusy(false); }
  };

  return (
    <AuthCard wide title={workspaces.length ? "Choose a workspace" : "You're not in a workspace yet"} sub={`Signed in as ${user.email}`}>
      {error === "suspended" && <div className="mb-4"><FormAlert>That workspace is suspended. Contact your account manager or choose another workspace.</FormAlert></div>}
      {error === "not-a-member" && <div className="mb-4"><FormAlert>You&apos;re no longer a member of that workspace.</FormAlert></div>}
      {workspaces.length ? (
        <form onSubmit={submit} className="flex flex-col gap-4">
          <label className="flex h-12 items-center gap-2.5 rounded-[14px] bg-mint-50 px-4 ring-1 ring-inset ring-navy-900/[0.07] transition-[background-color,box-shadow] focus-within:bg-pure-white focus-within:ring-2 focus-within:ring-brand-500">
            <Search aria-hidden className="size-4 text-content-subtle" /><span className="sr-only">Find workspace</span>
            <input data-bare value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find workspace" className="flex-1 border-0 bg-transparent p-0 text-[15px] text-content-emphasis outline-none placeholder:text-navy-400 focus:ring-0" />
          </label>
          <fieldset className="flex flex-col gap-2">
            <legend className="sr-only">Workspaces</legend>
            {list.map((w) => (
              <label key={w.id} className={cn("flex cursor-pointer items-center gap-3 rounded-2xl p-3 transition-[background-color,box-shadow] hover:bg-bg-muted has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500", sel === w.id ? "bg-mint-50 ring-2 ring-navy-900" : "ring-1 ring-navy-900/[0.08]")}>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-sm font-semibold text-white">{w.initial}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2 text-sm font-medium text-content-emphasis">{w.name}<Badge variant="gray">{ROLE[roleOf(w.id)]}</Badge></span>
                  <span className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-content-subtle">
                    {w.entitlements.filter((e) => e.state === "active" || e.state === "trial").map((e) => {
                      const [variant, label] = STATE[e.state as "active" | "trial"];
                      return <Badge key={e.service} variant={variant}>{service(e.service).short}: {label}</Badge>;
                    })}
                    <span>{w.country}</span>
                  </span>
                </span>
                <input type="radio" name="workspace" value={w.id} checked={sel === w.id} onChange={() => setSel(w.id)} className="size-4 accent-brand-600" />
              </label>
            ))}
            {!list.length && <p className="py-6 text-center text-sm text-content-subtle">No workspace matches &quot;{q}&quot;.</p>}
          </fieldset>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-sm text-content-default"><Checkbox defaultChecked className="data-[state=checked]:border-brand-600 data-[state=checked]:bg-brand-600" />Remember my choice</label>
            <Button type="submit" variant="brand" text="Continue" disabled={!sel} loading={busy} className="w-auto px-5" />
          </div>
        </form>
      ) : (
        <p className="text-sm text-content-subtle">Ask an administrator to invite you, or create a workspace for your company.</p>
      )}
      <div className="mt-6 flex justify-between border-t border-border-subtle pt-4 text-sm">
        <Link href="/new-workspace" className={authLink}>Create a new workspace</Link>
        <button type="button" onClick={async () => { await signOut(); router.push("/sign-in?signed-out=1"); }} className={authLink}>Sign out</button>
      </div>
    </AuthCard>
  );
}
