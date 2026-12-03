"use client";

import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Button, type ButtonProps } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Sheet } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/komputy/platform/shared";
import { showCode } from "@/lib/code";
import { useChangeEntitlement } from "@/lib/platform/console";

export type EntKind =
  "trial" | "activate" | "units" | "suspend" | "extend" | "expire";
type Svc = "ecl" | "leases";
const TITLE: Record<EntKind, string> = {
  trial: "Grant trial",
  activate: "Activate service",
  units: "Add units",
  suspend: "Suspend service",
  extend: "Extend trial",
  expire: "Expire service",
};
const NAME: Record<Svc, string> = {
  ecl: "Expected Credit Loss",
  leases: "Lease Accounting",
};
const iso = (d: Date) => d.toISOString().slice(0, 10);
const num = (v: string) => (v === "" ? 0 : Math.max(0, Number(v) || 0));

/** PA4 entitlement drawer. Every change needs a reason, is logged and emailed to the workspace owner. The API records sales changes as proposals. */
export function EntitlementSheet({
  kind,
  ws,
  wsId,
  service = "leases",
  linked,
  label,
  variant = "secondary",
  onDone,
  nested,
}: {
  kind: EntKind;
  ws: string;
  wsId: string;
  service?: Svc;
  linked?: string;
  label: ReactNode;
  variant?: ButtonProps["variant"];
  onDone?: () => void;
  nested?: boolean;
}) {
  const change = useChangeEntitlement(wsId);
  const [open, setOpen] = useState(false);
  const [svc, setSvc] = useState<Svc>(service);
  const [reason, setReason] = useState(
    kind === "suspend" ? "Contract expired" : "",
  );
  const [days, setDays] = useState(kind === "extend" ? 7 : 14);
  const [a, setA] = useState(service === "ecl" ? 20 : 250);
  const [b, setB] = useState(service === "ecl" ? 250000 : 3);
  const [start, setStart] = useState(() => iso(new Date()));
  const [end, setEnd] = useState(() => iso(new Date(Date.now() + 365 * 864e5)));
  const [ref, setRef] = useState(""),
    [price, setPrice] = useState(""),
    [watermark, setWatermark] = useState(true);
  const [msg, setMsg] = useState(
    `Your ${NAME[service]} contract has ended. Data is view only. Contact your account manager to renew.`,
  );
  const [keepData, setKeepData] = useState(true);
  const danger = kind === "suspend" || kind === "expire";
  const ok =
    reason.trim().length >= 3 &&
    (kind !== "activate" || (start && end > start)) &&
    (!danger || keepData);
  const why =
    reason.trim().length < 3
      ? "A reason is required"
      : kind === "activate" && !(end > start)
        ? "End must be after start"
        : "Keep data view only";
  const lim: Record<string, number> = svc === "ecl" ? { runs_month: a, loans_run: b } : { active_leases: a, entities: b };
  const submit = () =>
    change.mutate(
      {
        service: svc,
        kind,
        reason: reason.trim(),
        ...((kind === "trial" || kind === "extend") && { days: Math.min(30, Math.max(1, days)) }),
        ...((kind === "trial" || kind === "activate" || kind === "units") && { limits: lim }),
        ...(kind === "trial" && { watermark }),
        ...(kind === "activate" && { startsAt: start, endsAt: end, contractRef: ref || undefined, priceNote: price || undefined, linkedRequest: linked }),
        ...(danger && { clientMessage: msg }),
      },
      {
        onSuccess: ({ proposed }) => {
          setOpen(false);
          toast.success(proposed ? `Proposal recorded for ${ws}` : `${TITLE[kind]} · ${NAME[svc]}`, {
            description: proposed ? "A platform admin applies entitlement changes." : "Logged and emailed to the workspace owner.",
          });
          onDone?.();
        },
        onError: (e) => toast.error(e.message),
      },
    );
  const limits = (
    <div className="grid grid-cols-2 gap-3">
      <Field label={svc === "ecl" ? "Runs / month" : "Active leases"}>
        <Input
          type="number"
          min={0}
          value={a}
          onChange={(e) => setA(num(e.target.value))}
        />
      </Field>
      <Field label={svc === "ecl" ? "Loans per run" : "Entities"}>
        <Input
          type="number"
          min={0}
          value={b}
          onChange={(e) => setB(num(e.target.value))}
        />
      </Field>
    </div>
  );
  const cta =
    kind === "activate"
      ? `Activate ${NAME[svc]}`
      : kind === "extend"
        ? `Extend by ${Math.min(30, days)} days`
        : TITLE[kind];
  return (
    <>
      <Button
        size="sm"
        variant={variant}
        className="w-fit"
        text={label}
        onClick={() => setOpen(true)}
      />
      <Sheet open={open} onOpenChange={setOpen} nested={nested}>
        <div className="flex items-start justify-between gap-4 border-b border-border-subtle p-5">
          <div className="flex flex-col gap-1">
            <Sheet.Title>
              {TITLE[kind]} · {ws}
            </Sheet.Title>
            <Sheet.Description>
              Logged and emailed to the workspace owner.
            </Sheet.Description>
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-5 p-5">
          {danger && (
            <div className="rounded-xl border border-content-error/20 bg-bg-error px-4 py-3 text-sm text-content-error">
              The client keeps their data. Outputs become view only.
            </div>
          )}
          <Field label="Service">
            <Select value={svc} onChange={(e) => setSvc(e.target.value as Svc)}>
              <option value="leases">Lease Accounting</option>
              <option value="ecl">Expected Credit Loss</option>
            </Select>
          </Field>
          {kind === "trial" && (
            <>
              <Field label="Duration (days)">
                <Input
                  type="number"
                  min={1}
                  value={days}
                  onChange={(e) => setDays(num(e.target.value))}
                />
              </Field>
              {limits}
              <label className="flex items-center gap-3 text-sm text-content-default">
                <Switch
                  checked={watermark}
                  fn={setWatermark}
                  aria-label="Watermark outputs as TRIAL"
                />
                Watermark outputs as TRIAL
              </label>
            </>
          )}
          {kind === "activate" && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Start">
                  <Input
                    type="date"
                    value={start}
                    onChange={(e) => setStart(e.target.value)}
                  />
                </Field>
                <Field label="End">
                  <Input
                    type="date"
                    value={end}
                    onChange={(e) => setEnd(e.target.value)}
                  />
                </Field>
              </div>
              {limits}
              <Field label="Contract reference">
                <Input
                  value={ref}
                  onChange={(e) => setRef(e.target.value)}
                  className="font-mono"
                  placeholder="KCB-2026-LEASE"
                  maxLength={60}
                />
              </Field>
              <Field label="Price note (internal)">
                <Input
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="USD 900 / month, annual"
                  maxLength={200}
                />
              </Field>
              {linked && (
                <p className="text-xs text-content-subtle">
                  Linked request{" "}
                  <span className="rounded-md bg-bg-success px-1.5 py-0.5 font-mono text-content-success">
                    {showCode(linked)} · will be marked Won
                  </span>
                </p>
              )}
              <div className="rounded-xl border border-border-subtle bg-bg-muted p-4">
                <p className="mb-1 text-xs font-medium uppercase tracking-wide text-content-subtle">
                  What the client will see
                </p>
                <p className="text-sm text-content-emphasis">
                  {NAME[svc]} is now active ·{" "}
                  {svc === "ecl" ? `${a} runs / month` : `${a} leases`} · until{" "}
                  {end}
                </p>
              </div>
            </>
          )}
          {kind === "units" && limits}
          {kind === "extend" && (
            <Field label="+ days (max 30)">
              <Input
                type="number"
                min={1}
                max={30}
                value={days}
                onChange={(e) => setDays(Math.min(30, num(e.target.value)))}
              />
            </Field>
          )}
          {danger && (
            <>
              <Field label="Message shown to client">
                <Textarea
                  value={msg}
                  onChange={(e) => setMsg(e.target.value)}
                  maxLength={1000}
                  rows={3}
                />
              </Field>
              <label className="flex items-center gap-2 text-sm text-content-default">
                <Checkbox
                  checked={keepData}
                  onCheckedChange={(v) => setKeepData(v === true)}
                />
                Keep data view only (required)
              </label>
            </>
          )}
          <Field label="Reason (required, logged)">
            <Textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={500}
              rows={3}
              placeholder={
                kind === "extend" ? "Customer evaluating with auditors" : ""
              }
            />
          </Field>
        </div>
        <div className="flex justify-end gap-2 border-t border-border-subtle p-5">
          <Sheet.Close asChild>
            <Button
              variant="secondary"
              className="w-fit"
              text="Cancel"
              onClick={() => setOpen(false)}
            />
          </Sheet.Close>
          <Button
            variant={danger ? "danger" : "primary"}
            className="w-fit"
            text={cta}
            onClick={submit}
            loading={change.isPending}
            disabled={!ok}
            disabledTooltip={!ok ? why : undefined}
          />
        </div>
      </Sheet>
    </>
  );
}
