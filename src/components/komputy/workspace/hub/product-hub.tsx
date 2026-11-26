"use client";

import { PageShell } from "@/components/komputy/shared/page-shell";
import { OnboardingChecklist } from "@/components/komputy/onboarding/checklist";
import { WelcomeModal } from "@/components/komputy/onboarding/welcome-modal";
import { TourMode } from "@/components/komputy/onboarding/tour";
import { Section } from "@/components/komputy/workspace/shared/section";
import { AttentionList } from "@/components/komputy/workspace/hub/attention-list";
import {
  RecentActivity,
  WhatsNew,
} from "@/components/komputy/workspace/hub/feed";
import { FirstRun } from "@/components/komputy/workspace/hub/first-run";
import {
  EclCard,
  LeasesCard,
  MoreCard,
} from "@/components/komputy/workspace/hub/product-cards";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { fromDecimal } from "@/lib/format";
import { qk } from "@/lib/query/keys";
import { useAuditFeed } from "@/lib/workspace/activity";
import { useAttention } from "@/lib/workspace/workspace";
import { Skeleton } from "@/components/ui/skeleton";
import type { Run } from "@/types/domain";
import { canUse, entitlement, isComputed } from "@/lib/entitlements";
import { SERVICES } from "@/lib/services";
import { useSession } from "@/lib/auth/session";
import type { Entitlement, ServiceId } from "@/types/domain";
import { usePortfolio } from "@/lib/leases/reports";
import { currentPeriod, useClose, usePeriods } from "@/lib/leases/close";

/** Leases card fed by the leases read models (portfolio totals + open period close). Mounted only when the person uses Leases. */
function LeasesHubCard({ e }: { e: Entitlement }) {
  const period = currentPeriod(usePeriods().data);
  const O = usePortfolio(period).data?.overview, close = useClose(period).data;
  const done = close?.steps.filter((x) => x.status === "done").length ?? 0, of = close?.steps.length ?? 0;
  const label = close ? `${new Date(`${close.period}-01T00:00:00`).toLocaleDateString(undefined, { month: "long", year: "numeric" })} close` : "Close not started";
  const summary = O && (O.active > 0 || O.byClass.length) ? { liability: fromDecimal(O.liability), rou: fromDecimal(O.rou), close: { label, step: Math.min(done + 1, of || 1), of: of || 1 } } : undefined;
  return <LeasesCard e={e} summary={summary} />;
}

/** Product Hub (HM1-HM4). `scenario=trial` = ECL trial + Leases locked; `scenario=new` = brand-new workspace. */
export function ProductHub({
  scenario,
  tour,
  welcome,
}: {
  scenario?: string;
  tour?: boolean;
  welcome?: boolean;
}) {
  const { user, workspace: ws, role: demoRole } = useSession();
  const first = user.name.split(" ")[0];
  const ecl: Entitlement = entitlement(ws, "ecl"),
    leases: Entitlement = entitlement(ws, "leases");
  const isNew = scenario === "new";
  const ent = { ecl, leases };
  // Staff preview sees everything; otherwise the person's service roles decide.
  const role = {
    ecl: demoRole === "staff" || user.ecl !== "none",
    leases: demoRole === "staff" || user.leases !== "none",
  };
  const mine = (["ecl", "leases"] as const).filter(
    (id) => canUse(ent[id].state) && role[id],
  );
  const more = SERVICES.filter((s) => !mine.includes(s.id as "ecl")).map(
    (s) => {
      const live = s.id === "ecl" || s.id === "leases";
      return {
        id: s.id as ServiceId,
        state: live ? ent[s.id as "ecl"].state : entitlement(ws, s.id).state,
        noRole:
          s.live &&
          live &&
          canUse(ent[s.id as "ecl"].state) &&
          !role[s.id as "ecl"],
      };
    },
  );
  type ApiRun = Omit<Run, "totalEcl" | "exposure" | "coverage" | "deltaVsPrior" | "stages"> & { totalEcl: string | null; exposure: string | null; coverage: string | null; deltaVsPrior: string | null; stages: { stage: 1 | 2 | 3; ecl: string; exposure: string; share: string }[] };
  const runs = useQuery({
    queryKey: [...qk.ecl.runs, "hub"],
    enabled: mine.includes("ecl"),
    queryFn: () => api.get<{ items: ApiRun[] }>("/api/ecl/runs?status=needs-review,returned,signed-off,archived&limit=20").then((r) => r.items),
  });
  const computed: Run[] = (runs.data ?? []).filter(isComputed).map((r) => ({
    ...r, totalEcl: fromDecimal(r.totalEcl), exposure: fromDecimal(r.exposure), coverage: fromDecimal(r.coverage), deltaVsPrior: fromDecimal(r.deltaVsPrior) || 0,
    stages: r.stages.map((x) => ({ stage: x.stage, ecl: fromDecimal(x.ecl), exposure: fromDecimal(x.exposure), share: fromDecimal(x.share) })),
  }));
  const latest = computed.find((r) => r.status === "signed-off") ?? computed[0];
  const att = useAttention();
  const feed = useAuditFeed("activity", { limit: 8 });
  const attention = (att.data ?? []).filter(
    (a) => canUse(leases.state) || a.service !== "leases",
  );

  const products = (
    <>
      {mine.length > 0 && (
        <Section title={mine.length > 1 ? "Your products" : "Your product"}>
          <div
            className={
              mine.length > 1 ? "grid gap-4 md:grid-cols-2" : "grid gap-4"
            }
          >
            {mine.includes("ecl") && (
              <EclCard e={ecl} run={latest} sample={latest?.sample} />
            )}
            {mine.includes("leases") && <LeasesHubCard e={leases} />}
          </div>
        </Section>
      )}
      {more.length > 0 && (
        <Section title="More from Komputy">
          <div className="grid gap-4 md:grid-cols-2">
            {more.map((s) => (
              <MoreCard key={s.id} {...s} />
            ))}
          </div>
        </Section>
      )}
    </>
  );

  const body = isNew ? (
    <div className="flex flex-col gap-8">
      <FirstRun />
      {products}
      <OnboardingChecklist />
    </div>
  ) : (
    <div className="flex flex-col gap-8">
      {products}
      <div className="max-md:order-last">
        <OnboardingChecklist />
      </div>
      <Section title="Needs your attention">
        {att.isPending ? <Skeleton className="h-24 w-full" /> : att.isError ? <p className="text-content-subtle text-sm">{att.error.message}</p> : <AttentionList items={attention} />}
      </Section>
      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <Section title="Recent activity">
          {feed.isPending ? <Skeleton className="h-48 w-full" /> : feed.isError ? <p className="text-content-subtle text-sm">{feed.error.message}</p> : <RecentActivity events={feed.data.pages[0].items.slice(0, 8)} />}
        </Section>
        <Section title="What's new">
          <WhatsNew />
        </Section>
      </div>
    </div>
  );

  return (
    <>
      {tour && <TourMode />}
      <WelcomeModal force={welcome} />
      {isNew ? (
        <div className="mx-auto flex w-full max-w-screen-xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {body}
        </div>
      ) : (
        <PageShell
          title="Product Hub"
          description={`Welcome, ${first}. Open a product or explore what else ${ws.name} can use.`}
        >
          {body}
        </PageShell>
      )}
    </>
  );
}
