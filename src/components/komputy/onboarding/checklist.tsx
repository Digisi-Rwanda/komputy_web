"use client";
import Link from "next/link";
import { Check, ChevronDown, CircleCheck, EyeOff, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProgressCircle } from "@/components/ui/progress-circle";
import { LinkButton } from "@/components/komputy/auth/link-button";
import { GROUPS } from "@/data/checklist";
import { cn } from "@/lib/utils";
import { useSession } from "@/lib/auth/session";
import type { ServiceState } from "@/types/domain";
import { useOnboarding, useUpdateOnboarding } from "@/lib/workspace/onboarding";

const usable = (st?: ServiceState) => st === "active" || st === "trial";

/** Setup checklist: progress ring, collapsible groups, next step highlighted, locked services, hide and reopen. */
export function OnboardingChecklist({ className }: { className?: string }) {
  const { workspace } = useSession();
  const s = useOnboarding();
  const { mutate: updateOnboarding } = useUpdateOnboarding();
  const states = Object.fromEntries(workspace.entitlements.map((e) => [e.service, e.state])) as Partial<Record<string, ServiceState>>;
  const groups = GROUPS.filter((g) => !g.service || usable(states[g.service]));
  const locked = GROUPS.filter((g) => g.service && !usable(states[g.service]));
  const tasks = groups.flatMap((g) => g.tasks);
  const done = tasks.filter((t) => s.done.includes(t.id)).length;
  const nextId = tasks.find((t) => !s.done.includes(t.id))?.id;

  if (s.dismissed) return (
    <p className={cn("text-sm text-content-subtle", className)}>
      Setup checklist hidden.{" "}
      <button type="button" onClick={() => updateOnboarding({ dismissed: false })} className="font-medium text-brand-600 hover:underline">Show it again</button>
    </p>
  );

  if (done === tasks.length) return (
    <section className={cn("flex items-center gap-3 rounded-[20px] bg-bg-success p-4 ring-1 ring-content-success/20", className)}>
      <CircleCheck aria-hidden className="size-5 text-content-success" />
      <p className="flex-1 text-sm text-content-emphasis">{workspace.name} is set up. Nice work.</p>
      <Button variant="outline" text="Hide" onClick={() => updateOnboarding({ dismissed: true })} className="h-8 w-auto" />
    </section>
  );

  return (
    <section aria-labelledby="setup-title" className={cn("overflow-hidden rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5", className)}>
      <header className="flex items-center gap-4 border-b border-border-subtle px-5 py-4">
        <div className="relative flex size-12 items-center justify-center">
          <ProgressCircle progress={done / tasks.length} strokeWidth={10} className="absolute inset-0 size-12 text-brand-600 [--track-color:theme(colors.mint.100)]" />
          <span className="text-xs font-semibold tabular-nums text-content-emphasis">{done}/{tasks.length}</span>
        </div>
        <div className="min-w-0 flex-1">
          <h2 id="setup-title" className="font-display text-base font-medium tracking-[-0.01em] text-content-emphasis">Set up {workspace.name}</h2>
          <p className="text-xs text-content-subtle">{tasks.length - done} steps left, about 10 minutes</p>
        </div>
        <Button variant="outline" icon={<EyeOff className="size-4" />} aria-label="Hide checklist" title="Hide checklist" onClick={() => updateOnboarding({ dismissed: true })} className="size-8 w-8 px-0" />
      </header>
      {groups.map((g) => {
        const open = !s.collapsed.includes(g.id);
        const gDone = g.tasks.filter((t) => s.done.includes(t.id)).length;
        const st = g.service && states[g.service];
        return (
          <div key={g.id} className="border-b border-border-subtle last:border-0">
            <button
              type="button"
              aria-expanded={open}
              onClick={() => updateOnboarding({ collapsed: open ? [...s.collapsed, g.id] : s.collapsed.filter((c) => c !== g.id) })}
              className="flex w-full items-center gap-3 px-5 py-3 text-left text-sm font-medium text-content-emphasis hover:bg-bg-subtle"
            >
              <span className="flex flex-1 items-center gap-2">{g.title}{st === "trial" && <Badge variant="amber">Trial</Badge>}</span>
              <span className="text-xs tabular-nums text-content-subtle">{gDone}/{g.tasks.length}</span>
              <ChevronDown aria-hidden className={cn("size-4 text-content-subtle transition-transform", open && "rotate-180", "motion-reduce:transition-none")} />
            </button>
            {open && (
              <ul className="flex flex-col gap-1 px-3 pb-3">
                {g.tasks.map((t) => {
                  const isDone = s.done.includes(t.id), isNext = t.id === nextId;
                  return (
                    <li key={t.id} className={cn("flex flex-wrap items-center gap-3 rounded-lg px-3 py-2", isNext && "bg-mint-50 ring-1 ring-mint-300")}>
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={isDone}
                        aria-label={`Mark "${t.label}" ${isDone ? "not done" : "done"}`}
                        onClick={() => updateOnboarding({ task: t.id, done: !s.done.includes(t.id) })}
                        className={cn("flex size-5 shrink-0 items-center justify-center rounded-full transition-colors motion-reduce:transition-none", isDone ? "bg-mint-100 text-brand-800 ring-1 ring-brand-600/30" : "ring-1 ring-border-default hover:ring-brand-400")}
                      >
                        {isDone && <Check className="size-3" strokeWidth={3} />}
                      </button>
                      <span className={cn("min-w-0 flex-1 text-sm", isDone ? "text-content-muted line-through" : "text-content-default")}>
                        {t.label}{t.hint && <span className="text-content-subtle">: {t.hint}</span>}
                        {isNext && <Badge variant="violet" className="ml-2 inline-block align-middle">Next</Badge>}
                      </span>
                      {!isDone && (
                        <LinkButton href={t.action.href} size="sm" variant={t.action.primary ? "primary" : "secondary"} onClick={() => !t.action.primary && updateOnboarding({ task: t.id, done: true })}>
                          {t.action.label}
                        </LinkButton>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
      {locked.map((g) => (
        <div key={g.id} className="flex items-center gap-3 border-t border-border-subtle px-5 py-3 text-sm text-content-subtle">
          <Lock aria-hidden className="size-4" />
          <span className="flex-1">{g.title}: not active</span>
          <Link href="/admin/services" className="font-medium text-brand-600 hover:underline">Start trial</Link>
        </div>
      ))}
    </section>
  );
}
