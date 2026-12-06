"use client";
import Link from "next/link";
import {
  ChevronDown,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  FileText,
  Plus,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { useSession } from "@/lib/auth/session";
import { PRODUCTS, productChip } from "@/lib/app/adapters/shell";
import { useAttention, useChecklist, useEclLatest, useEclQuota } from "@/lib/hooks/shell";
import { useAskAdmin, useStartTrial, useWaitlist } from "@/lib/hooks/access";
import { Button } from "@/components/app/atoms/Button";
import { Label, ProgressBar, QuotaMeter, Skeleton } from "@/components/app/atoms/Misc";
import { Delta, Money } from "@/components/app/atoms/Numbers";
import { StatusChip } from "@/components/app/atoms/StatusChip";
import { Halftone } from "@/components/app/molecules/Halftone";
import { StageMix } from "@/components/app/charts";


const MONO =
  "font-mono text-[0.7rem] tracking-[0.05em] text-ink uppercase tabular-nums";

const greeting = () => {
  const h = Number(new Date().toLocaleString("en-GB", { hour: "numeric", hour12: false, timeZone: "Africa/Kigali" }));
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};

const CARD = "group/card relative flex gap-4 border p-5 transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-0.5 hover:border-blue hover:shadow-[0_14px_30px_-18px_rgb(11_45_77/0.35)] lg:p-6";
const CARD_TONE = {
  ecl: "border-line-blue bg-[linear-gradient(140deg,#ffffff_35%,var(--color-wash))]",
  leases: "border-ochre/40 bg-[linear-gradient(140deg,#ffffff_35%,var(--color-ochre-wash))]",
  "credit-score": "border-coral/30 bg-[linear-gradient(140deg,#ffffff_35%,var(--color-coral-wash))]",
  ifrs17: "border-navy/15 bg-[linear-gradient(140deg,#ffffff_35%,#e6edf4)]",
};
const FOLD = "group border border-line bg-white open:pb-4";
const SUMMARY = "flex cursor-pointer list-none items-center gap-3 px-5 py-3.5 hover:bg-fill focus-visible:outline-2 focus-visible:outline-blue [&::-webkit-details-marker]:hidden";

export function Hub() {
  const session = useSession();
  const firstName = session.user.name.split(" ")[0] ?? "";
  const ents = new Map(session.workspace.entitlements.map((e) => [e.service, e]));
  const products = PRODUCTS.map((p) => ({ ...p, state: productChip(ents.get(p.id)?.state), raw: ents.get(p.id)?.state, eyebrow: ents.has(p.id) && productChip(ents.get(p.id)?.state) === "active" ? "Your product" : "More from Komputy" }));
  const [ecl, ...more] = products;
  const latestQ = useEclLatest();
  const latest = latestQ.data ?? null;
  const quota = useEclQuota().data;
  const checklist = useChecklist();
  const attentionQ = useAttention();
  const attention = attentionQ.data ?? [];
  const ask = useAskAdmin();
  const trial = useStartTrial();
  const waitlist = useWaitlist();
  const admin = session.data?.workspaceRole === "owner" || session.data?.workspaceRole === "admin";
  const done = checklist?.filter((c) => c.done).length ?? 0;
  const dateLine = [
    new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Kigali" }).replace(",", ""),
    session.workspace.name,
    latest && `${latest.name} latest run`,
  ].filter(Boolean).join(" · ");
  const action = (p: (typeof products)[number]): React.ReactNode => {
    if (p.state === "active") return <Button variant="primary" href={p.href}>Open</Button>;
    if (p.state === "soon")
      return (
        <Button loading={waitlist.isPending && waitlist.variables === p.id} onClick={() => waitlist.mutate(p.id)}>
          {p.id === "ifrs17" ? "Request interest" : "Join waitlist"}
        </Button>
      );
    // never had it: admins can start a trial; anyone else asks an admin
    const neverHad = !p.raw;
    return (
      <>
        {neverHad && admin ? (
          <Button variant="primary" loading={trial.isPending} onClick={() => trial.mutate(p.id)}>Start 14-day trial</Button>
        ) : (
          <Button variant="primary" loading={ask.isPending} onClick={() => ask.mutate({ service: p.id })}>Request access</Button>
        )}
        <Button href={`/locked/${p.id}`}>
          Learn more <ArrowUpRight aria-hidden className="size-3.5" />
        </Button>
      </>
    );
  };

  return (
    <div className="grid gap-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[2.5rem] leading-none tracking-[-0.035em] text-ink">
            {greeting()}{firstName && `, ${firstName}`}
          </h1>
          <p className="mt-3 flex items-center gap-2 font-mono text-[0.8rem] text-body">
            {dateLine}
            <Sparkles
              aria-hidden
              strokeWidth={1.5}
              className="size-3.5 text-blue"
            />
          </p>
        </div>
        <div className="flex gap-2">
          {admin && <Button href="/admin/members?invite=1">Invite team</Button>}
          <Button variant="primary" href="/ecl/runs/new">
            New ECL run <Plus aria-hidden className="size-3.5" />
          </Button>
        </div>
      </header>

      {/* products: separate clickable cards, each tinted from the palette */}
      <div className="grid gap-4 lg:grid-cols-2">
        <article aria-labelledby="p-ecl" className={cn(CARD, CARD_TONE.ecl)}>
          <Link href={ecl.href} tabIndex={-1} aria-hidden className="absolute inset-0" />
          <div className="pointer-events-none relative min-w-0 flex-1 [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
            <div className="flex items-center justify-between gap-2">
              <Label>{ecl.eyebrow}</Label>
              <StatusChip status={ecl.state} />
            </div>
            <h2
              id="p-ecl"
              className="mt-3 font-display text-[1.75rem] leading-tight tracking-[-0.03em] text-ink"
            >
              {ecl.code}
            </h2>
            <p className="font-ui text-base text-body">{ecl.name}</p>
            {ecl.state !== "active" ? (
              <>
                <p className="mt-3 max-w-md font-ui text-sm leading-relaxed text-body">{ecl.body}</p>
                <div className="mt-4 flex flex-wrap gap-2">{action(ecl)}</div>
              </>
            ) : latestQ.isPending ? (
              <Skeleton className="mt-4 h-16 max-w-sm" />
            ) : latest ? (
              <>
                <p className={cn(MONO, "mt-4 truncate text-[0.66rem] text-body")}>
                  Latest run · {latest.ref} · {latest.name}
                </p>
                <p className="mt-1.5 flex flex-wrap items-baseline gap-x-3 font-mono text-[1.4rem] tracking-[-0.02em] text-ink">
                  <Money value={latest.total} />
                  {latest.deltaPct != null && (
                    <Delta
                      value={latest.deltaPct}
                      suffix="vs prior run"
                      className="font-ui text-sm"
                    />
                  )}
                </p>
                <StageMix
                  s1={latest.share[1]}
                  s2={latest.share[2]}
                  s3={latest.share[3]}
                  labels
                  className="mt-3 max-w-sm"
                />
              </>
            ) : (
              <p className="mt-4 max-w-sm font-ui text-sm text-body">No computed runs yet. Start with your own data or try the sample run.</p>
            )}
            {ecl.state === "active" && quota && quota.limit > 0 && (
              <QuotaMeter
                used={quota.used}
                total={quota.limit}
                label="Runs this month"
                className="mt-4 max-w-sm"
              />
            )}
            {ecl.state === "active" && (
              <div className="mt-4 flex gap-2">
                <Button variant="primary" size="sm" href={ecl.href}>
                  Open
                </Button>
                <Button size="sm" href="/ecl/runs/new">
                  New run
                </Button>
              </div>
            )}
          </div>
          <Halftone
            variant="bars"
            className="pointer-events-none hidden w-32 self-end sm:block xl:w-40"
          />
        </article>

        {more.map((p) => (
          <article key={p.id} aria-labelledby={`p-${p.id}`} className={cn(CARD, CARD_TONE[p.id as keyof typeof CARD_TONE])}>
            <Link href={p.href} tabIndex={-1} aria-hidden className="absolute inset-0" />
            <div className="pointer-events-none relative flex min-w-0 flex-1 flex-col [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
              <div className="flex items-center justify-between gap-2">
                <Label>{p.eyebrow}</Label>
                <StatusChip status={p.state} />
              </div>
              <h2
                id={`p-${p.id}`}
                className="mt-3 font-display text-[1.75rem] leading-tight tracking-[-0.03em] text-ink"
              >
                {p.code}
              </h2>
              <p className="font-ui text-base text-body">{p.name}</p>
              <p className="mt-3 max-w-md font-ui text-sm leading-relaxed text-body">
                {p.body}
              </p>
              {p.raw === "trial-expired" && (
                <p className={cn(MONO, "mt-4 text-[0.66rem] text-body")}>
                  Trial ended · your data stays available view only
                </p>
              )}
              <div className="mt-auto flex flex-wrap gap-2 pt-5">
                {action(p)}
              </div>
            </div>
            <Halftone
              variant={p.art as "building"}
              className="pointer-events-none hidden w-32 self-end sm:block xl:w-40"
            />
          </article>
        ))}
      </div>

      {/* setup + attention: quiet, collapsible rows so the product cards lead */}
      <div className="grid items-start gap-4 lg:grid-cols-2">

        <details aria-labelledby="h-setup" className={FOLD}>
          <summary className={SUMMARY}>
            <Label as="h2">
              <span id="h-setup">Setup checklist</span>
            </Label>
            <span className="ml-auto flex items-center gap-3">
              <span className={MONO}>{done} / {checklist?.length ?? 0}</span>
              <ChevronDown aria-hidden className="size-4 text-subtle transition-transform group-open:rotate-180" />
            </span>
          </summary>
          <div className="border-t border-line px-5 pt-1">
          <ProgressBar
            value={checklist?.length ? (done / checklist.length) * 100 : 0}
            label="Setup progress"
            className="mt-3"
          />
          {!checklist && <Skeleton className="mt-3 h-40" />}
          <ul className="mt-3">
            {checklist?.map((c) => (
              <li
                key={c.id}
                className="flex h-9 items-center gap-3 border-b border-line font-ui text-sm last:border-b-0"
              >
                <span
                  aria-hidden
                  className={cn(
                    "grid size-4 shrink-0 place-items-center border",
                    c.done ? "border-blue bg-blue text-white" : "border-line-2",
                  )}
                >
                  {c.done && <Check strokeWidth={3} className="size-3" />}
                </span>
                <span
                  className={cn(
                    "flex-1 truncate",
                    c.done ? "text-subtle line-through" : "text-ink",
                  )}
                >
                  {c.label}
                  <span className="sr-only">
                    {c.done ? " (done)" : " (to do)"}
                  </span>
                </span>
                {!c.done && c.href && (
                  <Link
                    href={c.href}
                    className="inline-flex items-center gap-1 font-mono text-[0.72rem] tracking-[0.05em] text-blue uppercase hover:underline focus-visible:outline-2 focus-visible:outline-blue"
                  >
                    {c.action ?? "Set up"}{" "}
                    <ArrowRight aria-hidden className="size-3.5" />
                  </Link>
                )}
              </li>
            ))}
          </ul>
          </div>
        </details>

        <details aria-labelledby="h-attn" className={FOLD}>
          <summary className={SUMMARY}>
            <Label as="h2">
              <span id="h-attn">Needs your attention</span>
            </Label>
            <span className="ml-auto flex items-center gap-3">
              {attention.length > 0 && <span className="inline-flex h-5 min-w-5 items-center justify-center bg-coral-ink px-1.5 font-mono text-[0.66rem] text-white">{attention.length}</span>}
              <ChevronDown aria-hidden className="size-4 text-subtle transition-transform group-open:rotate-180" />
            </span>
          </summary>
          <div className="border-t border-line px-5 pt-1">
          {attentionQ.isPending && <Skeleton className="mt-3 h-32" />}
          {attentionQ.isSuccess && !attention.length && (
            <p className="mt-3 font-ui text-sm text-body">Nothing needs you right now.</p>
          )}
          <ul className="mt-3">
            {attention.map((a) => {
              const I =
                { file: FileText, alert: AlertTriangle, clock: Clock }[
                  a.icon
                ] ?? FileText;
              return (
                <li
                  key={a.id}
                  className="flex items-center gap-3 border-b border-line py-2.5 font-ui last:border-b-0"
                >
                  <I
                    aria-hidden
                    strokeWidth={1.5}
                    className={cn(
                      "size-6 shrink-0",
                      { blue: "text-blue", bad: "text-bad", warn: "text-s2" }[
                        a.tone
                      ],
                    )}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">
                      {a.title}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-xs text-subtle">
                      {a.sub}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant={a.primary ? "primary" : "secondary"}
                    href={a.href}
                    className={a.primary ? "" : "border-blue text-blue"}
                  >
                    {a.action}
                  </Button>
                </li>
              );
            })}
          </ul>
          </div>
        </details>
      </div>
    </div>
  );
}
