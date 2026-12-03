"use client";

import Link from "next/link";

import { Check, ArrowLeft } from "lucide-react";
import { LockedActions } from "@/components/komputy/workspace/access/locked-actions";
import { LockedPreview } from "@/components/komputy/workspace/access/locked-preview";
import { LOCKED_COPY, TRIAL_TERMS } from "@/data/locked-copy";
import { SERVICE_PAGES } from "@/data/services";
import { service } from "@/lib/services";
import { useSession } from "@/lib/auth/session";
import { entitlement } from "@/lib/entitlements";
import { useLockedState } from "@/lib/workspace/requests";
import type { ServiceId } from "@/types/domain";

/** Service not active (AC1/AC2). `as=member` previews the member view; `state=requested` the requested panel. */
export function LockedPage({ id, asMember, requested }: { id: ServiceId; asMember?: boolean; requested?: boolean }) {
  const { role, workspace } = useSession();
  const s = service(id), page = SERVICE_PAGES[id];
  const c = LOCKED_COPY[id] ?? {
    eyebrow: `${s.name}${s.standard ? ` · ${s.standard}` : ""}`, title: page.kind === "soon" ? page.title : `${s.name} isn't active yet`, sub: page.sub,
    ticks: page.kind === "soon" ? page.willDo.map((w) => w.title) : [], price: s.live ? "From USD 1,200 / month" : "Coming soon",
    trial: s.live ? "14 day trial. No card needed." : "Join the waitlist to hear first.", url: `komputy.com/${id}`,
  };
  const admin = !asMember && role !== "member";
  const locked = useLockedState(id);
  // "" = every workspace admin (API default); otherwise the chosen admin's id.
  const admins = [{ id: "", name: "Workspace admins" }, ...(locked.data?.admins ?? [])];
  return (
    <section aria-labelledby="locked-title" className="mx-auto flex w-full max-w-[880px] flex-col gap-8 px-4 py-8 sm:px-6 lg:py-12">
      <div className="flex flex-col gap-3">
        <Link href="/hub" aria-label="Back to Product Hub" className="group/back text-content-subtle hover:text-content-emphasis inline-flex w-fit items-center gap-2.5 rounded-full text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
          <span className="bg-bg-default flex size-9 items-center justify-center rounded-full shadow-card ring-1 ring-navy-900/10"><ArrowLeft className="size-[18px] transition-transform motion-safe:group-hover/back:-translate-x-0.5" aria-hidden /></span>
          Product Hub
        </Link>
        <p className="text-brand-700 text-xs font-medium uppercase tracking-wide">{c.eyebrow}</p>
        <h1 id="locked-title" className="text-content-emphasis font-display text-3xl font-semibold leading-tight tracking-tight md:text-4xl">{c.title}</h1>
        <p className="text-content-subtle text-base">{c.sub}</p>
      </div>
      <LockedPreview url={c.url} kind={id === "leases" ? "leases" : id === "ecl" ? "ecl" : "other"} />
      <ul className="flex flex-col gap-2">{c.ticks.map((t) => <li key={t} className="text-content-default flex items-center gap-2 text-sm"><Check aria-hidden className="text-brand-600 size-4" />{t}</li>)}</ul>
      <p className="text-content-subtle text-sm">{c.price}</p>
      <div className="flex flex-col gap-3">
        <LockedActions key={locked.data?.pending?.ref ?? "none"} pending={locked.data?.pending} service={id} name={s.name} admin={admin} live={s.live} admins={admins} terms={TRIAL_TERMS[id] ?? ["Length · 14 days"]} initialRequested={requested || entitlement(workspace, id).state === "requested"} />
        <p className="text-content-subtle text-xs">{c.trial}</p>
      </div>
    </section>
  );
}
