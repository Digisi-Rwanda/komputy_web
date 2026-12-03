"use client";

import { useState } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Banner } from "@/components/blocks/dashboard/banner";
import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";
import { useLeasesSetup, useOpenPeriod, useSaveEntity, useSetupDecision, useSubmitSetup, type Setup, type SetupStatus, type SetupVersion } from "@/lib/leases/setup";
import { LeaseChart } from "./lease-chart";
import { ASSET_CLASSES as CLASSES, Field, LinkButton, QueryState } from "./lease-ui";

const glKeys: [string, string][] = [
  ["rou_cost", "ROU asset: cost"],
  ["rou_accdep", "ROU asset: accumulated depreciation"],
  ["lease_liability", "Lease liability"],
  ["interest_expense", "Interest expense"],
  ["depreciation_expense", "Depreciation expense"],
  ["cash_payable", "Cash / payables clearing"],
  ["restoration_provision", "Restoration provision"],
  ["idc_clearing", "Initial direct costs clearing"],
  ["incentive_receivable", "Lease incentive receivable"],
  ["modification_gain_loss", "Modification gain / loss"],
  ["lease_expense", "Short term / low value lease expense"],
];
/** Newest version of a setup kind (the API lists them oldest first). */
const latest = (vs: SetupVersion[]) => vs.reduce<SetupVersion | undefined>((a, v) => (!a || v.version > a.version ? v : a), undefined);
const nextMonth = () => { const d = new Date(); d.setUTCMonth(d.getUTCMonth() + 1); return d.toISOString().slice(0, 7); };
const PILL: Record<SetupStatus, ["positive" | "warning" | "neutral", string]> =
  {
    approved: ["positive", "Approved"],
    pending: ["warning", "Pending approval"],
    draft: ["neutral", "Draft"],
    "not-started": ["neutral", "Not started"],
  };
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const today = () => new Date().toISOString().slice(0, 10);
const toggle = (list: string[], v: string) =>
  list.includes(v) ? list.filter((x) => x !== v) : [...list, v];

/** LA-01 setup gate: entity, GL, periods, policies, rates. Policies, rates and GL are approved by a second person. */
export function SetupGate(props: { initialStep?: string; trialStarted?: boolean }) {
  const q = useLeasesSetup();
  return <QueryState q={q} className="h-96">{q.data && <SetupBody s={q.data} {...props} />}</QueryState>;
}

function SetupBody({
  s: data,
  initialStep = "entity",
  trialStarted,
}: {
  s: Setup;
  initialStep?: string;
  trialStarted?: boolean;
}) {
  const steps = data.steps, periods = data.periods;
  const saveEntity = useSaveEntity(), openPeriod = useOpenPeriod(), submitSetup = useSubmitSetup(), decision = useSetupDecision();
  const busy = saveEntity.isPending || openPeriod.isPending || submitSetup.isPending || decision.isPending;
  const pol0 = latest(data.policies), curve0 = latest(data.curves), gl0 = latest(data.gl);
  const [cur, setCur] = useState(
    steps.some((s) => s.id === initialStep)
      ? initialStep
      : (steps.find((s) => s.status !== "approved")?.id ?? "entity"),
  );
  const step = steps.find((s) => s.id === cur)!;
  const approved = steps.filter((s) => s.status === "approved").length;
  const [entity, setEntity] = useState({
    name: data.entity?.name ?? "",
    currency: data.entity?.currency ?? "USD",
    country: data.entity?.country ?? "",
    fyStartMonth: data.entity?.fyStartMonth ?? 1,
    bookName: data.book?.name ?? "IFRS 16 book",
  });
  const [gl, setGl] = useState<Record<string, string>>((gl0?.accounts as Record<string, string>) ?? {});
  const [pol, setPol] = useState({
    dayCount: (pol0?.dayCount as string) ?? "periodic",
    shortTermClasses: (pol0?.shortTermClasses as string[]) ?? [],
    lowValueElection: (pol0?.lowValueElection as boolean) ?? false,
    lowValueThreshold: (pol0?.lowValueThreshold as string) ?? "",
    separateNonLeaseClasses: (pol0?.separateNonLeaseClasses as string[]) ?? [],
    capitalisationThreshold: (pol0?.capitalisationThreshold as string) ?? "0",
  });
  const curveCcy = entity.currency;
  const [curve, setCurve] = useState(
    ((curve0?.points as { currency: string; termYears: number; rate: string }[]) ?? [])
      .filter((p) => p.currency === curveCcy)
      .map((p) => ({ termYears: String(p.termYears), rate: p.rate })),
  );
  const [source, setSource] = useState((curve0?.source as string) ?? "");
  const [from, setFrom] = useState(today());
  const [period, setPeriod] = useState(periods[0]?.key ?? nextMonth());
  const kind = ({ gl: "gl", policies: "policies", rates: "curves" } as const)[cur as "gl"];
  const pending = kind ? [...data[kind]].reverse().find((v) => v.status === "in_review") : undefined;
  const codes = Object.values(gl).filter(Boolean),
    dupe = codes.find((c, i) => codes.indexOf(c) !== i);
  const curveOk =
    curve.length > 0 &&
    curve.every(
      (p) =>
        Number(p.termYears) > 0 && Number(p.rate) > 0 && Number(p.rate) < 0.4,
    );
  const blocked =
    cur === "gl"
      ? dupe
        ? "An account is used twice"
        : codes.length < glKeys.length
          ? "Map every purpose to an account"
          : undefined
      : cur === "rates" && !curveOk
        ? "Fix the curve"
        : cur === "rates" && !source.trim()
          ? "Say where the rates come from"
          : cur === "entity" && entity.name.trim().length < 2
            ? "Enter the entity name"
            : cur === "periods" && periods.length
              ? "The first period is already open"
              : undefined;
  const direct = cur === "entity" || cur === "periods";
  const opts = {
    onSuccess: () => toast.success(direct ? `${step.label} saved` : `${step.label} submitted for approval`),
    onError: (e: Error) => toast.error(e.message),
  };
  const save = () => {
    if (cur === "entity") return saveEntity.mutate({ ...entity, name: entity.name.trim() }, opts);
    if (cur === "periods") return openPeriod.mutate(period, opts);
    const payload =
      cur === "gl" ? { accounts: gl }
        : cur === "policies" ? pol
          : { source: source.trim(), points: curve.map((p) => ({ currency: curveCcy, termYears: Number(p.termYears), rate: p.rate.trim() })) };
    submitSetup.mutate({ kind: kind!, data: payload, effectiveFrom: from }, opts);
  };
  const decide = (approve: boolean) =>
    pending &&
    decision.mutate(
      { kind: pending.kind, version: pending.version, approve },
      { onSuccess: () => toast.success(approve ? `${step.label} approved` : `${step.label} returned`), onError: (e) => toast.error(e.message) },
    );
  const mine = pending?.createdBy === data.meId;

  return (
    <div className="flex flex-col gap-6">
      {trialStarted && (
        <Banner
          variant="info"
          title="Your trial is ready."
          description="Finish these steps to add your first lease."
        />
      )}
      <div className="flex flex-wrap items-start gap-4">
        <div className="flex-1">
          <h2 className="font-display text-xl font-semibold text-content-emphasis">
            Set up Lease Accounting
          </h2>
          <p className="text-sm text-content-subtle">
            Complete these five steps before adding leases. Policies, rates and
            GL changes are approved by a second person.
          </p>
        </div>
        <ToneBadge tone={approved === 5 ? "positive" : "neutral"}>
          {approved} of 5 approved
        </ToneBadge>
      </div>
      <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <ol className="flex flex-col gap-1">
          {steps.map((s, i) => (
            <li key={s.id}>
              <button
                type="button"
                aria-current={s.id === cur ? "step" : undefined}
                onClick={() => setCur(s.id)}
                className={cn(
                  "flex w-full flex-wrap items-center gap-x-3 gap-y-1 rounded-lg px-3 py-2.5 text-left",
                  s.id === cur ? "bg-bg-emphasis" : "hover:bg-bg-subtle",
                )}
              >
                <span
                  className={cn(
                    "inline-flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-medium",
                    s.status === "approved"
                      ? "bg-brand-600 text-pure-white"
                      : s.id === cur
                        ? "bg-brand-600 text-white"
                        : "border border-border-default text-content-subtle",
                  )}
                >
                  {s.status === "approved" ? (
                    <Check className="size-3.5" />
                  ) : (
                    i + 1
                  )}
                </span>
                <span className="min-w-[6.5rem] flex-1 whitespace-nowrap text-sm text-content-emphasis">
                  {s.label}
                </span>
                <ToneBadge tone={PILL[s.status][0]}>
                  {PILL[s.status][1]}
                </ToneBadge>
              </button>
            </li>
          ))}
        </ol>
        <section className="flex flex-col gap-5 rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5 p-6">
          <h3 className="text-base font-display font-medium tracking-[-0.01em] text-content-emphasis">
            {step.label}
          </h3>
          {step.status === "pending" && (
            <Banner
              variant="warning"
              title={mine ? "Waiting for a reviewer in the Inbox." : `Version ${pending?.version ?? ""} is waiting for your review.`}
              description={mine ? "You can't approve your own change." : pending?.reason || "Approve it or return it to the preparer."}
            />
          )}
          {cur === "entity" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Legal entity name"
                id="le-name"
                className="sm:col-span-2"
              >
                <Input
                  id="le-name"
                  value={entity.name}
                  maxLength={200}
                  onChange={(e) =>
                    setEntity({ ...entity, name: e.target.value })
                  }
                />
              </Field>
              <Field label="Country" id="le-country">
                <Input
                  id="le-country"
                  value={entity.country}
                  maxLength={64}
                  onChange={(e) =>
                    setEntity({ ...entity, country: e.target.value })
                  }
                />
              </Field>
              <Field label="Financial year starts" id="le-fy">
                <Select
                  id="le-fy"
                  value={String(entity.fyStartMonth)}
                  onChange={(e) =>
                    setEntity({
                      ...entity,
                      fyStartMonth: Number(e.target.value),
                    })
                  }
                >
                  {MONTHS.map((m, i) => (
                    <option key={m} value={i + 1}>
                      {m}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Functional currency" id="le-fc">
                <Select
                  id="le-fc"
                  value={entity.currency}
                  onChange={(e) =>
                    setEntity({ ...entity, currency: e.target.value })
                  }
                >
                  {["USD", "RWF", "KES", "UGX", "TZS", "EUR"].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Ledger / book name" id="le-book">
                <Input
                  id="le-book"
                  value={entity.bookName}
                  maxLength={100}
                  onChange={(e) =>
                    setEntity({ ...entity, bookName: e.target.value })
                  }
                />
              </Field>
              <Field
                label="Framework"
                id="le-fw"
                help="Lessee accounting under IFRS 16."
              >
                <Select id="le-fw" defaultValue="ifrs16" disabled>
                  <option value="ifrs16">IFRS 16</option>
                </Select>
              </Field>
            </div>
          )}
          {cur === "gl" && (
            <>
              <div className="overflow-x-auto rounded-xl border border-border-subtle">
                <table className="w-full min-w-[520px] text-sm">
                  <caption className="sr-only">Account mapping</caption>
                  <thead className="bg-bg-muted">
                    <tr>
                      {["Purpose", "GL account"].map((h) => (
                        <th
                          key={h}
                          scope="col"
                          className="px-4 py-2 text-left text-xs font-medium text-content-subtle"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {glKeys.map(([k, label]) => (
                      <tr key={k} className="border-t border-border-subtle">
                        <td className="px-4 py-2 text-content-default">
                          {label}
                        </td>
                        <td className="px-4 py-2">
                          <Input
                            aria-label={`GL account for ${label}`}
                            value={gl[k] ?? ""}
                            maxLength={40}
                            error={
                              gl[k] && gl[k] === dupe ? "Duplicate" : undefined
                            }
                            onChange={(e) =>
                              setGl({ ...gl, [k]: e.target.value.trim() })
                            }
                            className="h-8 font-mono"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {dupe && (
                <p className="text-xs text-content-error">
                  Account {dupe} is used for more than one purpose.
                </p>
              )}
            </>
          )}
          {cur === "periods" && (
            <>
              <p className="text-sm text-content-default">
                Open the first accounting period. Leases post into open periods;
                closed periods are locked.
              </p>
              <Field
                label="First period to open"
                id="pe-first"
                className="max-w-xs"
              >
                <Input
                  id="pe-first"
                  type="month"
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                />
              </Field>
              <p className="text-xs text-content-subtle">
                Open periods:{" "}
                {periods.map((x) => `${x.key} (${x.status})`).join(", ")}
              </p>
              <Banner
                variant="info"
                title="Locked periods cannot change."
                description="Reopening needs a reason and is logged."
              />
            </>
          )}
          {cur === "policies" && (
            <div className="flex flex-col gap-4">
              <fieldset className="flex flex-col gap-2">
                <legend className="mb-1 text-sm text-content-default">
                  Short term exemption (12 months or less) applies to
                </legend>
                <div className="flex flex-wrap gap-2">
                  {CLASSES.map(([v, l]) => (
                    <Button
                      key={v}
                      size="sm"
                      className="w-auto"
                      aria-pressed={pol.shortTermClasses.includes(v)}
                      variant={
                        pol.shortTermClasses.includes(v)
                          ? "primary"
                          : "secondary"
                      }
                      text={l}
                      onClick={() =>
                        setPol({
                          ...pol,
                          shortTermClasses: toggle(pol.shortTermClasses, v),
                        })
                      }
                    />
                  ))}
                </div>
              </fieldset>
              <label className="flex items-center gap-3 text-sm text-content-default">
                <Switch
                  checked={pol.lowValueElection}
                  fn={(v: boolean) => setPol({ ...pol, lowValueElection: v })}
                  aria-label="Apply the low value exemption"
                />
                Apply the low value exemption
              </label>
              {pol.lowValueElection && (
                <Field
                  label={`Low value threshold · ${entity.currency}`}
                  id="po-th"
                  className="max-w-xs"
                >
                  <Input
                    id="po-th"
                    inputMode="decimal"
                    value={pol.lowValueThreshold}
                    onChange={(e) =>
                      setPol({ ...pol, lowValueThreshold: e.target.value })
                    }
                  />
                </Field>
              )}
              <fieldset className="flex flex-col gap-2">
                <legend className="mb-1 text-sm text-content-default">
                  Separate non lease components for
                </legend>
                <div className="flex flex-wrap gap-2">
                  {CLASSES.map(([v, l]) => (
                    <Button
                      key={v}
                      size="sm"
                      className="w-auto"
                      aria-pressed={pol.separateNonLeaseClasses.includes(v)}
                      variant={
                        pol.separateNonLeaseClasses.includes(v)
                          ? "primary"
                          : "secondary"
                      }
                      text={l}
                      onClick={() =>
                        setPol({
                          ...pol,
                          separateNonLeaseClasses: toggle(
                            pol.separateNonLeaseClasses,
                            v,
                          ),
                        })
                      }
                    />
                  ))}
                </div>
              </fieldset>
              <Field
                label={`Capitalisation threshold · ${entity.currency}`}
                id="po-cap"
                className="max-w-xs"
              >
                <Input
                  id="po-cap"
                  inputMode="decimal"
                  value={pol.capitalisationThreshold}
                  onChange={(e) =>
                    setPol({ ...pol, capitalisationThreshold: e.target.value })
                  }
                />
              </Field>
              <div className="flex flex-col gap-1.5">
                <span className="text-sm text-content-default">
                  Day count convention
                </span>
                <ToggleGroup
                  className="w-fit"
                  selected={pol.dayCount}
                  selectAction={(v) => setPol({ ...pol, dayCount: v })}
                  options={[
                    { value: "periodic", label: "Periodic" },
                    { value: "act365", label: "Actual/365" },
                  ]}
                />
              </div>
            </div>
          )}
          {cur === "rates" && (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
              <div className="flex flex-col gap-3">
                <Field
                  label="Source"
                  id="rc-src"
                  help="e.g. treasury memo reference"
                >
                  <Input
                    id="rc-src"
                    value={source}
                    maxLength={200}
                    onChange={(e) => setSource(e.target.value)}
                  />
                </Field>
                <table className="text-sm tabular-nums">
                  <caption className="sr-only">Rate curve</caption>
                  <thead>
                    <tr className="text-xs text-content-subtle">
                      <th scope="col" className="py-1 text-left font-medium">
                        Term (years)
                      </th>
                      <th scope="col" className="py-1 text-left font-medium">
                        Rate (decimal)
                      </th>
                      <th>
                        <span className="sr-only">Remove</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {curve.map((p, i) => (
                      <tr key={i} className="border-t border-border-subtle">
                        <td className="py-1.5 pr-2">
                          <Input
                            aria-label="Term in years"
                            inputMode="decimal"
                            value={p.termYears}
                            onChange={(e) =>
                              setCurve(
                                curve.map((x, j) =>
                                  j === i
                                    ? { ...x, termYears: e.target.value }
                                    : x,
                                ),
                              )
                            }
                            className="h-8"
                          />
                        </td>
                        <td className="py-1.5 pr-2">
                          <Input
                            aria-label="Rate"
                            inputMode="decimal"
                            value={p.rate}
                            onChange={(e) =>
                              setCurve(
                                curve.map((x, j) =>
                                  j === i ? { ...x, rate: e.target.value } : x,
                                ),
                              )
                            }
                            className="h-8 font-mono"
                          />
                        </td>
                        <td>
                          <button
                            type="button"
                            aria-label="Remove tenor"
                            className="rounded-md p-1.5 text-content-subtle hover:bg-bg-muted"
                            onClick={() =>
                              setCurve(curve.filter((_, j) => j !== i))
                            }
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <Button
                  size="sm"
                  variant="secondary"
                  icon={<Plus className="size-4" />}
                  className="w-fit"
                  text="Add tenor"
                  onClick={() =>
                    setCurve([...curve, { termYears: "", rate: "" }])
                  }
                />
                {!curveOk && (
                  <p className="text-xs text-content-error">
                    Each tenor needs years above 0 and a rate between 0 and 0.40
                    (e.g. 0.095 = 9.5 %).
                  </p>
                )}
              </div>
              <LeaseChart
                height="h-44"
                data={curve
                  .filter((p) => Number(p.termYears) > 0)
                  .sort((a, z) => Number(a.termYears) - Number(z.termYears))
                  .map((p) => ({
                    date: new Date(Date.UTC(2000 + Number(p.termYears), 0, 1)),
                    values: { rate: Number(p.rate) * 100 },
                  }))}
                xFormat={(d) => `${d.getUTCFullYear() - 2000}y`}
                yFormat={(v) => `${v.toFixed(2)} %`}
                series={[{ id: "rate", label: "IBR", color: "text-brand-600" }]}
              />
            </div>
          )}
          {!direct && (
            <Field label="Effective from" id="eff" className="max-w-xs">
              <Input
                id="eff"
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
            </Field>
          )}
          <div className="mt-2 flex flex-wrap justify-end gap-2 border-t border-border-subtle pt-4">
            {step.status === "pending" ? (
              mine || !pending ? (
                <p className="text-sm text-content-subtle">
                  Submitted. A reviewer approves it in the Inbox.
                </p>
              ) : (
                <>
                  <Button variant="secondary" className="w-auto" text="Return" loading={busy} onClick={() => decide(false)} />
                  <Button className="w-auto" text="Approve" loading={busy} onClick={() => decide(true)} />
                </>
              )
            ) : (
              <Button
                className="w-auto"
                disabledTooltip={blocked}
                loading={busy}
                onClick={save}
                text={
                  direct
                    ? step.status === "approved"
                      ? "Save changes"
                      : "Save"
                    : step.status === "approved"
                      ? "Submit a new version"
                      : "Submit for approval"
                }
              />
            )}
          </div>
        </section>
      </div>
      {approved === 5 && (
        <Banner
          variant="info"
          title="Setup complete. You can add leases now."
          action={
            <LinkButton href="/leases/new" className="h-8">
              New lease
            </LinkButton>
          }
        />
      )}
    </div>
  );
}
