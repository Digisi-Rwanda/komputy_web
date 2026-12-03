"use client";
import { useEffect, useState } from "react";
import { Database, Settings2, Users } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/komputy/auth/link-button";
import { Badge } from "@/components/ui/badge";
import { KomputyLogo } from "@/components/komputy/shared/komputy-logo";
import { useSession } from "@/lib/auth/session";
import { useOnboarding, useUpdateOnboarding } from "@/lib/workspace/onboarding";

const ROWS = [
  { icon: Database, title: "Try it with sample data", body: "See a full run in 2 minutes." },
  { icon: Settings2, title: "Set up your own data", body: "Segments, collateral, templates." },
  { icon: Users, title: "Invite your team", body: "Reviewers sign off, analysts upload." },
];

/** First sign in welcome. Shows once per browser, or again when the URL has ?welcome=1 (or `force`). */
export function WelcomeModal({ force }: { force?: boolean }) {
  const { user, workspace } = useSession();
  const { welcomed } = useOnboarding();
  const { mutate: updateOnboarding } = useUpdateOnboarding();
  const [forced, setForced] = useState(Boolean(force));
  useEffect(() => { if (new URLSearchParams(window.location.search).get("welcome") === "1") setForced(true); }, []);
  const open = forced || !welcomed;
  const close = () => { setForced(false); updateOnboarding({ welcomed: true }); };
  const trial = workspace.entitlements.find((e) => e.state === "trial");
  const first = user.name.split(" ")[0];

  return (
    <Modal open={open} onOpenChange={(v) => !v && close()} title={`Welcome to Komputy, ${first}`} className="max-w-lg">
      <div className="relative overflow-hidden p-6">
        <div aria-hidden className="pointer-events-none absolute -top-24 left-1/2 h-48 w-80 -translate-x-1/2 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="relative flex flex-col items-center text-center">
          <span className="flex size-12 items-center justify-center rounded-xl border border-border-subtle bg-bg-default shadow-[0_0_32px] shadow-brand-500/30">
            <KomputyLogo showWordmark={false} className="h-6" />
          </span>
          <h2 className="mt-4 font-display text-lg font-semibold text-content-emphasis">Welcome to Komputy, {first}.</h2>
          <p className="mt-1 text-sm text-content-subtle">
            {workspace.name} is ready.{trial ? " Your trial includes sample data and 3 runs." : ""}
          </p>
        </div>
        <ul className="relative mt-6 divide-y divide-border-subtle rounded-xl border border-border-subtle">
          {ROWS.map((r) => (
            <li key={r.title} className="flex items-center gap-3 px-4 py-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-mint-100 text-brand-800"><r.icon aria-hidden className="size-4" /></span>
              <span className="text-sm text-content-emphasis">{r.title} <span className="text-content-subtle">{r.body}</span></span>
            </li>
          ))}
        </ul>
        {trial && <Badge variant="amber" className="relative mt-4">Trial: 3 of 3 runs, 14 days</Badge>}
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-border-subtle bg-bg-muted px-6 py-4">
        <LinkButton href="/ecl/sample?run=1" onClick={close} variant="brand" className="h-9">Start with sample data</LinkButton>
        <LinkButton href="/admin/profile" onClick={close} className="h-9">Set up my workspace</LinkButton>
        <Button variant="outline" text="Skip for now" onClick={close} className="ml-auto h-9 w-auto" />
      </div>
    </Modal>
  );
}
