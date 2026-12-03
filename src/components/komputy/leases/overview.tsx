"use client";

import Link from "next/link";
import { ArrowRight, FileText, Upload } from "lucide-react";
import { Banner } from "@/components/blocks/dashboard/banner";
import { EmptyState } from "@/components/composed/empty-state";
import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Skeleton } from "@/components/ui/skeleton";
import { date, moneyFromDecimal as money, month } from "@/lib/format";
import { currentPeriod, useClose, usePeriods } from "@/lib/leases/close";
import { useImports } from "@/lib/leases/imports";
import { age, useInbox } from "@/lib/leases/inbox";
import { usePortfolio } from "@/lib/leases/reports";
import { useLeasesSetup } from "@/lib/leases/setup";
import type { Tone } from "@/types/ui";
import { STEPS } from "./close";
import { Card, Kpi, LinkButton, num, Waterfall } from "./lease-ui";

/** LA-02 overview. `state` previews setup / empty / loading; otherwise the real state decides. */
export function LeasesOverview({ state: preview }: { state?: string }) {
  const setup = useLeasesSetup(), periods = usePeriods(), period = currentPeriod(periods.data);
  const pf = usePortfolio(period), inboxQ = useInbox(), importsQ = useImports(), closeQ = useClose(period);
  const O = pf.data?.overview, currency = pf.data?.currency ?? "";
  const setupLeft = setup.data?.steps.filter((x) => x.status !== "approved").length ?? 0;
  const state = preview ?? (setup.isPending || pf.isPending || periods.isPending ? "loading" : setupLeft ? "setup" : !O || (O.active === 0 && !O.byClass.length) ? "empty" : undefined);
  if (state === "loading")
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-40 rounded-xl" />
        <div className="grid gap-4 sm:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      </div>
    );
  if (state === "setup")
    return (
      <Banner
        variant="warning"
        title={`Setup is ${(setup.data?.steps.length ?? 0) - setupLeft} of ${setup.data?.steps.length ?? 0} approved.`}
        description="New leases unlock once policies and rate curves are approved."
        action={
          <LinkButton href="/leases/setup" variant="secondary">
            Finish setup
          </LinkButton>
        }
      />
    );
  if (state === "empty")
    return (
      <EmptyState
        icon={FileText}
        title="No leases yet"
        description="Add your first lease or import a register from Excel."
        className="rounded-xl border border-border-subtle py-16"
      >
        <div className="flex gap-2">
          <LinkButton href="/leases/new">New lease</LinkButton>
          <LinkButton
            href="/leases/new?mode=import"
            variant="secondary"
            icon={<Upload className="size-4" />}
          >
            Import
          </LinkButton>
        </div>
      </EmptyState>
    );

  if (!O) return null;
  const inbox = inboxQ.data?.waiting ?? [], mySubmissions = inboxQ.data?.submitted ?? [], imports = importsQ.data ?? [];
  const close = closeQ.data;
  const total = O.byClass.reduce((a, [, v]) => a + num(v), 0);
  const label = new Date(`${pf.data?.period ?? period}-01T00:00:00`).toLocaleString("en-GB", {
    month: "long",
    year: "numeric",
  });
  const attention: [string, string, Tone, string, string, string][] = [
    ...inbox.map(
      (i) =>
        [
          i.title,
          i.meta,
          "info",
          "Awaiting approval",
          age(i.at),
          "/leases/inbox",
        ] as [string, string, Tone, string, string, string],
    ),
    ...mySubmissions
      .filter((m) => m.returnComment)
      .map(
        (m) =>
          [
            m.title,
            `Returned: "${m.returnComment}"`,
            "warning",
            "Returned",
            age(m.at),
            `/leases/register/${m.leaseId}/summary`,
          ] as [string, string, Tone, string, string, string],
      ),
    ...imports
      .filter((i) => i.status === "needs_fixing" || i.errors > 0 && !["committed", "cancelled"].includes(i.status))
      .map(
        (i) =>
          [
            `Import ${i.id}`,
            `${i.fileName} has rows with errors`,
            "negative",
            "Needs fixing",
            "",
            "/leases/new?mode=import",
          ] as [string, string, Tone, string, string, string],
      ),
  ].slice(0, 8);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,2fr)]">
        <Kpi
          hero
          label={`Total lease liability · ${label}`}
          value={
            <>
              {currency} {money(O.liability)}
            </>
          }
          meta={`${O.active} active leases · ${O.entities} entit${O.entities === 1 ? "y" : "ies"}`}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Kpi label="ROU assets" value={money(O.rou)} meta={currency} />
          <Kpi
            label="Current liability"
            value={money(O.current)}
            meta="Due in under 12 months"
          />
          <Kpi
            label="Payments due in 30 days"
            value={money(O.due30)}
            meta={`${O.due30Count} leases`}
          />
          <Kpi
            label="Expiring in 12 months"
            value={`${O.expiring12} leases`}
            meta={
              <span className="inline-flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-content-warning" />
                Review renewals
              </span>
            }
          />
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card title="Liability roll forward · financial year to date">
          <Waterfall steps={O.rollForward.map((x) => ({ ...x, value: num(x.value) }))} format={(v) => money(v.toFixed(2))} />
        </Card>
        <Card title="Liability by asset class">
          <ul className="flex flex-col gap-4">
            {O.byClass.map(([k, v]) => (
              <li key={k} className="flex flex-col gap-1.5">
                <span className="flex justify-between text-sm">
                  <span className="text-content-emphasis">{k}</span>
                  <span className="tabular-nums text-content-default">
                    {money(v)}{" "}
                    <span className="text-content-subtle">
                      · {total ? ((num(v) / total) * 100).toFixed(1) : "0.0"} %
                    </span>
                  </span>
                </span>
                <ProgressBar
                  value={num(v)}
                  max={total}
                  className="[&>div]:bg-brand-600"
                />
              </li>
            ))}
          </ul>
        </Card>
      </div>
      {close && <Card
        title={`${month(close.period)} close`}
        actions={
          <Link
            href="/leases/close"
            className="text-sm font-medium text-brand-700 hover:underline"
          >
            Continue close
          </Link>
        }
      >
        <ol className="flex flex-wrap items-center gap-2">
          {close.steps.map((st, i) => (
            <li key={st.id} className="flex items-center gap-2">
              {i > 0 && (
                <span aria-hidden className="h-px w-5 bg-border-default" />
              )}
              <ToneBadge
                tone={
                  st.status === "done"
                    ? "positive"
                    : st.status === "warning"
                      ? "warning"
                      : st.status === "todo"
                        ? "info"
                        : "neutral"
                }
              >
                {STEPS.find((x) => x.id === st.id)?.short ?? st.id}
              </ToneBadge>
            </li>
          ))}
        </ol>
      </Card>}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card title="Needs attention" className="p-0 [&>div]:px-5 [&>div]:pt-5">
          <ul className="divide-y divide-border-subtle border-t border-border-subtle">
            {attention.map(([t, m, tone, st, age, href]) => (
              <li key={t}>
                <Link
                  href={href}
                  className="flex flex-wrap items-center gap-3 px-5 py-3 hover:bg-bg-muted"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm text-content-emphasis">
                      {t}
                    </span>
                    <span className="block text-xs text-content-subtle">
                      {m}
                    </span>
                  </span>
                  <ToneBadge tone={tone}>{st}</ToneBadge>
                  <span className="w-12 text-right text-xs text-content-subtle">
                    {age}
                  </span>
                </Link>
              </li>
            ))}
            {!attention.length && (
              <li className="px-5 py-6 text-center text-sm text-content-subtle">
                Nothing needs your attention.
              </li>
            )}
          </ul>
        </Card>
        <Card
          title="Upcoming expiries"
          className="p-0 [&>div]:px-5 [&>div]:pt-5"
        >
          <ul className="divide-y divide-border-subtle border-t border-border-subtle">
            {O.expiries.map(([id, , n, cp, end, liab]) => (
              <li
                key={id}
                className="flex flex-wrap items-center gap-3 px-5 py-3"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-sm text-content-emphasis">
                    {n}
                  </span>
                  <span className="block text-xs text-content-subtle">
                    {cp} · ends {date(end)} · {money(liab)}
                  </span>
                </span>
                <Link
                  href={`/leases/register/${id}/summary`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:underline"
                >
                  Review renewal
                  <ArrowRight className="size-3" />
                </Link>
              </li>
            ))}
            {!O.expiries.length && (
              <li className="px-5 py-6 text-center text-sm text-content-subtle">
                No leases end in the next 12 months.
              </li>
            )}
          </ul>
        </Card>
      </div>
    </div>
  );
}
