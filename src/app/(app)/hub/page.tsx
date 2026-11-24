import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader, Section } from "@/components/organisms/PageHeader";
import { Checklist } from "@/components/organisms/onboarding/Checklist";
import { TourMode } from "@/components/organisms/onboarding/TourMode";
import { WelcomeModal } from "@/components/organisms/onboarding/WelcomeModal";
import { Attention } from "@/components/organisms/home/Attention";
import { RecentActivity, WhatsNew } from "@/components/organisms/home/Feed";
import { EclCard, LeasesCard } from "@/components/organisms/home/ServiceCards";
import { MoreCard } from "@/components/organisms/home/ProductHub";
import { FirstRun } from "@/components/organisms/home/FirstRun";
import { daysLeft, entitlement } from "@/lib/entitlements";
import { SERVICES } from "@/lib/services";
import { listAudit } from "@/server/dal/audit";
import { homeAttention } from "@/server/dal/home";
import { listRuns } from "@/server/dal/engine";
import { getLeaseBook } from "@/server/dal/leases";
import { can } from "@/server/policy";
import { isComputed } from "@/lib/entitlements";
import { getOnboarding } from "@/server/dal/onboarding";
import { getWorkspace } from "@/server/dal/workspace";
import { requireMember } from "@/server/session";
import { one } from "@/lib/search";
import type { Entitlement } from "@/types/domain";
import { month } from "@/lib/format";

export const metadata: Metadata = { title: "Product Hub" };

// Home (blueprint §10, HM1-HM4). `?scenario=trial` = ECL trial + Leases locked (HM2); `?scenario=new` = brand-new workspace (HM3).
async function Body({ searchParams }: { searchParams: PageProps<"/hub">["searchParams"] }) {
  const sp = await searchParams;
  const scenario = one(sp.scenario);
  const p = await requireMember();
  const ws = (await getWorkspace(p.tenantId))!, first = p.name.split(" ")[0];
  let ecl: Entitlement = entitlement(ws, "ecl"), leases: Entitlement = entitlement(ws, "leases");
  if (scenario === "trial" || scenario === "new") {
    ecl = { service: "ecl", state: "trial", trialEndsAt: "2026-11-20", quota: { used: scenario === "new" ? 0 : 2, limit: 5, unit: "runs" } };
    leases = { service: "leases", state: "locked" };
  }
  const usable = (e: Entitlement) => e.state === "active" || e.state === "trial";
  const [runs, book] = await Promise.all([
    usable(ecl) && can(p, "ecl.view") ? listRuns(p) : null,
    usable(leases) && can(p, "leases.view") ? getLeaseBook(p) : null,
  ]);
  const computed = runs?.ok ? runs.data.filter(isComputed) : [];
  const latestRun = computed.find((r) => r.status === "signed-off") ?? computed[0];
  const lb = book?.ok ? book.data : null;
  const closeSteps = (lb?.close as { steps?: { status: string }[]; period?: string } | null) ?? null;
  const leaseSummary = lb && lb.register.length ? { liability: lb.overview.liability, rou: lb.overview.rou,
    close: { label: month(closeSteps?.period ?? lb.period), step: (closeSteps?.steps ?? []).filter((x) => x.status === "done" || x.status === "warning").length + 1, of: 8 } } : undefined;
  const isNew = scenario === "new";
  const states = { ecl: ecl.state, leases: leases.state };
  const progress = await getOnboarding(p.tenantId, p.mfa);
  // Product Hub: products the institution uses and the person has a role in; the rest go to "More from Komputy".
  const role = { ecl: can(p, "ecl.view"), leases: can(p, "leases.view") };
  const ent = { ecl, leases };
  const mine = (["ecl", "leases"] as const).filter((id) => usable(ent[id]) && role[id]);
  const more = SERVICES.filter((s) => !mine.includes(s.id as "ecl")).map((s) => ({ id: s.id, noRole: s.live && usable(ent[s.id as "ecl"]) && !role[s.id as "ecl"] }));

  return (
    <>
      {one(sp.tour) && <TourMode />}
      <WelcomeModal force={Boolean(one(sp.welcome))} name={first} workspace={ws.name} trial={ecl.state === "trial" ? `Your Expected Credit Loss trial runs for ${daysLeft(ecl)} more days.` : "Expected Credit Loss is active."} />
      {isNew ? <FirstRun /> : <PageHeader title="Product Hub" description={`Welcome, ${first}. Open a product or explore what else ${ws.name} can use.`} />}
      {mine.length > 0 && (
        <Section title={mine.length > 1 ? "Your products" : "Your product"}>
          <div className={mine.length > 1 ? "grid gap-4 md:grid-cols-2" : "grid gap-4"}>
            {mine.includes("ecl") && <EclCard e={ecl} run={latestRun} sample={scenario === "trial"} />}
            {mine.includes("leases") && <LeasesCard e={leases} summary={leaseSummary} />}
          </div>
        </Section>
      )}
      {more.length > 0 && (
        <Section title="More from Komputy">
          <div className="grid gap-4 md:grid-cols-2">
            {more.map((s) => <MoreCard key={s.id} id={s.id} state={(s.id === "ecl" || s.id === "leases" ? ent[s.id] : entitlement(ws, s.id)).state} noRole={s.noRole} />)}
          </div>
        </Section>
      )}
      {!isNew && <div className="max-md:order-last"><Checklist workspace={ws.name} states={states} progress={progress} /></div>}
      {isNew && <Checklist workspace={ws.name} states={states} progress={progress} />}
      {!isNew && <Section title="Needs your attention"><Attention items={(await homeAttention(p, ws.entitlements, { runs: runs?.ok ? runs.data : [], leaseInbox: lb?.inbox ?? [], reviewer: can(p, "ecl.review") })).filter((a) => usable(leases) || a.service !== "leases")} /></Section>}
      {!isNew && (
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <Section title="Recent activity"><RecentActivity events={await listAudit(p.tenantId, 8)} /></Section>
          <Section title="What's new"><WhatsNew /></Section>
        </div>
      )}
    </>
  );
}

export default function ProductHubPage({ searchParams }: PageProps<"/hub">) {
  return <Suspense fallback={<div className="flex flex-col gap-6"><div className="skeleton h-12 w-80 rounded-md" /><div className="skeleton h-64 rounded-panel" /></div>}><Body searchParams={searchParams} /></Suspense>;
}
