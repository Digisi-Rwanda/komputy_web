"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check } from "lucide-react";
import {
  ModalFooter,
  ModalHeader,
  ModalShell,
} from "@/components/blocks/modals/modal-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import { Meter } from "@/components/komputy/workspace/shared/meter";
import { Section, card } from "@/components/komputy/workspace/shared/section";
import { ServiceIcon } from "@/components/komputy/workspace/shared/service-meta";
import { Skeleton } from "@/components/ui/skeleton";
import { useServices } from "@/lib/workspace/workspace";
import { useRequestService, type ServiceRequest } from "@/lib/workspace/requests";

const WAITLIST: [string, "credit-score" | "ifrs17"][] = [
  ["Credit Score Modeling", "credit-score"],
  ["IFRS 17 Insurance Contracts", "ifrs17"],
];
const NEEDS = [
  ["runs", "More runs"],
  ["loans", "Larger loan books"],
  ["users", "More users"],
  ["other", "Other"],
];

/** CA4: entitlements are read only for the client; every lever is a request to Komputy. */
export function Services() {
  const q = useServices();
  const req = useRequestService();
  const services = q.data?.cards ?? [];
  const history = q.data?.history ?? [];
  const accountManager = q.data?.accountManager;
  const waitlist = q.data?.waitlist ?? [];
  const [open, setOpen] = useState(false);
  const [svc, setSvc] = useState<"ecl" | "leases">("ecl");
  const [need, setNeed] = useState("runs");
  const [amount, setAmount] = useState("30");
  const [note, setNote] = useState("");
  const ask = (b: ServiceRequest, ok = "Request sent to Komputy", done?: () => void) =>
    req.mutate(b, {
      onSuccess: () => { done?.(); toast.success(ok, { description: "We reply within 1 business day." }); },
      onError: (e) => toast.error(e.message),
    });
  const trial = (state: string) => state.toLowerCase().startsWith("trial");
  if (q.isPending) return <div className="grid gap-4 lg:grid-cols-2"><Skeleton className="h-56 rounded-xl" /><Skeleton className="h-56 rounded-xl" /></div>;
  if (q.isError) return <p className="text-content-subtle text-sm">{q.error.message}</p>;

  return (
    <div className="flex flex-col gap-8">
      <p className="text-content-subtle text-sm">
        Services are enabled by Komputy. Request changes and our team will get
        back to you within 1 business day.
      </p>
      <div className="grid gap-4 lg:grid-cols-2">
        {services.map((s) => (
          <section key={s.id} className={`${card} flex flex-col gap-4 p-5`}>
            <div className="flex flex-wrap items-center gap-3">
              <ServiceIcon id={s.id as "ecl"} />
              <h2 className="text-content-emphasis text-base font-display font-medium tracking-[-0.01em]">
                {s.name}
              </h2>
              <ToneBadge tone={s.tone}>{s.state}</ToneBadge>
            </div>
            <p className="text-content-subtle font-mono text-xs">{s.dates}</p>
            {s.meters.map(([l, u, m]) =>
              m ? (
                <Meter key={l} label={l} used={u} limit={m} />
              ) : (
                <p
                  key={l}
                  className="text-content-default flex justify-between text-sm"
                >
                  <span>{l}</span>
                  <span className="font-mono tabular-nums">
                    {u.toLocaleString("en-US")}
                  </span>
                </p>
              ),
            )}
            <div className="border-border-subtle mt-auto flex flex-wrap items-center gap-2 border-t pt-4">
              {s.id === "ecl" ? (
                <>
                  <Button
                    variant="secondary"
                    className="h-8 w-fit"
                    text="Request more capacity"
                    onClick={() => {
                      setSvc("ecl");
                      setOpen(true);
                    }}
                  />
                  {accountManager && <span className="text-content-subtle text-sm">
                    Account manager:{" "}
                    <span className="text-content-emphasis">
                      {accountManager.name}
                    </span>{" "}
                    · {accountManager.email}
                  </span>}
                </>
              ) : trial(s.state) ? (
                <>
                  <Button
                    variant="brand"
                    className="h-8 w-fit"
                    text="Request full access"
                    onClick={() => ask({ kind: "access", service: s.id })}
                  />
                  <Button
                    variant="secondary"
                    className="h-8 w-fit"
                    text="Extend trial"
                    onClick={() => ask({ kind: "extend", service: s.id })}
                  />
                </>
              ) : (
                <Button
                  variant="secondary"
                  className="h-8 w-fit"
                  text="Request more capacity"
                  onClick={() => {
                    setSvc("leases");
                    setOpen(true);
                  }}
                />
              )}
            </div>
          </section>
        ))}
      </div>
      <Section title="Coming soon">
        <div className="grid gap-3 sm:grid-cols-2">
          {WAITLIST.map(([n, id]) => (
            <div
              key={n}
              className={`${card} bg-bg-muted/50 flex items-center gap-3 p-4`}
            >
              <ServiceIcon id={id} className="size-8" />
              <span className="min-w-0 flex-1">
                <span className="text-content-emphasis block text-sm font-medium">
                  {n}
                </span>
                <span className="text-content-subtle text-xs">Coming soon</span>
              </span>
              {waitlist.includes(id) ? (
                <span className="text-brand-700 inline-flex items-center gap-1 text-sm">
                  <Check className="size-4" />
                  On waitlist
                </span>
              ) : (
                <Button
                  variant="secondary"
                  className="h-8 w-fit"
                  text="Join waitlist"
                  onClick={() => ask({ kind: "waitlist", service: id }, `You're on the ${n} waitlist`)}
                />
              )}
            </div>
          ))}
        </div>
      </Section>
      <Section title="Request history">
        {history.length === 0 ? (
          <p className="text-content-subtle text-sm">No requests yet.</p>
        ) : (
          <ul className={`${card} divide-border-subtle divide-y`}>
            {history.map(([t, tone, st, when], i) => (
              <li
                key={t + i}
                className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm"
              >
                <span className="text-content-emphasis flex-1">{t}</span>
                <ToneBadge tone={tone}>{st}</ToneBadge>
                <span className="text-content-subtle w-40 text-right text-xs">
                  {when}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Section>
      <ModalShell open={open} onOpenChange={setOpen}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask({ kind: "capacity", service: svc, need, amount: need === "runs" ? Number(amount) || undefined : undefined, note: note || undefined }, undefined, () => { setOpen(false); setNote(""); });
          }}
        >
          <ModalHeader
            title="Request more capacity"
            description="Your account manager confirms terms."
          />
          <div className="flex flex-col gap-5 px-4 py-6 sm:px-6">
            <label className="text-content-emphasis flex flex-col gap-1.5 text-sm font-medium">
              Service
              <Select
                value={svc}
                onChange={(e) => setSvc(e.target.value as "ecl" | "leases")}
              >
                <option value="ecl">Expected Credit Loss</option>
                <option value="leases">Lease Accounting</option>
              </Select>
            </label>
            <fieldset className="flex flex-col gap-2">
              <legend className="text-content-emphasis mb-2 text-sm font-medium">
                What do you need?
              </legend>
              <RadioGroup value={need} onValueChange={setNeed}>
                {NEEDS.map(([v, l]) => (
                  <label
                    key={v}
                    className="text-content-default flex items-center gap-2 text-sm"
                  >
                    <RadioGroupItem value={v} />
                    {l}
                  </label>
                ))}
              </RadioGroup>
            </fieldset>
            {need === "runs" && (
              <label className="text-content-emphasis flex flex-col gap-1.5 text-sm font-medium">
                Runs per month
                <Input
                  type="number"
                  min={1}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-32"
                />
              </label>
            )}
            <label className="text-content-emphasis flex flex-col gap-1.5 text-sm font-medium">
              Details
              <Textarea
                maxLength={1000}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </label>
            <p className="text-content-subtle text-xs">
              Nothing is charged online. Your account manager confirms terms.
            </p>
          </div>
          <ModalFooter>
            <Button
              type="button"
              variant="secondary"
              className="h-8 w-fit px-3"
              text="Cancel"
              onClick={() => setOpen(false)}
            />
            <Button
              type="submit"
              className="h-8 w-fit px-3"
              text="Send request"
              loading={req.isPending}
            />
          </ModalFooter>
        </form>
      </ModalShell>
    </div>
  );
}
