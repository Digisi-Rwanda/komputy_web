"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Lock } from "lucide-react";
import { SettingsRow, SettingsSection } from "@/components/blocks/dashboard/settings-section";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SaveBar } from "@/components/komputy/workspace/shared/save-bar";
import { toSquareWebp } from "@/lib/image";
import { Skeleton } from "@/components/ui/skeleton";
import { date as fmtDate } from "@/lib/format";
import { useCurrentWorkspace, useSetLogo, useUpdateWorkspaceProfile } from "@/lib/workspace/workspace";
import type { CurrentWorkspace } from "@/lib/workspace/types";

const init = (w?: CurrentWorkspace) => ({ name: w?.name ?? "", legal: w?.legalName ?? "", country: w?.country ?? "", currency: w?.currency ?? "", fye: w?.fiscalYearEnd ?? "12-31", date: w?.cadence ?? "monthly" });
const CURRENCIES = [["RWF", "RWF: Rwandan franc"], ["USD", "USD: US dollar"], ["KES", "KES: Kenyan shilling"], ["UGX", "UGX: Ugandan shilling"], ["TZS", "TZS: Tanzanian shilling"], ["EUR", "EUR: Euro"]];

/** CA6 workspace profile: identity, reporting defaults, read only data facts; save bar when dirty. */
export function WorkspaceProfile() {
  const q = useCurrentWorkspace();
  const ws = q.data;
  const upd = useUpdateWorkspaceProfile();
  const setLogoM = useSetLogo();
  const saved = init(ws);
  const [v, setV] = useState(saved);
  const [errs, setErrs] = useState<Record<string, string>>({});
  useEffect(() => { if (ws) setV(init(ws)); }, [ws]);
  const logo = ws?.logo ?? null;
  const putLogo = (l: string | null, ok: string) => setLogoM.mutate(l, { onSuccess: () => toast.success(ok), onError: (e) => toast.error(e.message) });
  const file = useRef<HTMLInputElement>(null);
  const changes = (Object.keys(v) as (keyof typeof v)[]).filter((k) => v[k] !== saved[k]).length;
  const f = (k: keyof typeof v) => ({ id: `ws-${k}`, value: v[k], onChange: (e: { target: { value: string } }) => setV((x) => ({ ...x, [k]: e.target.value })) });
  const nameErr = !v.name.trim() ? "Workspace name is required" : errs.name;
  if (q.isPending) return <div className="flex flex-col gap-6"><Skeleton className="h-48 rounded-xl" /><Skeleton className="h-48 rounded-xl" /></div>;
  if (q.isError || !ws) return <p className="text-content-subtle text-sm">{q.error?.message}</p>;

  return (
    <div className="flex flex-col gap-6">
      <SettingsSection title="Identity" description="Shown in the workspace switcher, emails and exported reports.">
        <SettingsRow title="Workspace name" htmlFor="ws-name"><div className="w-full"><Input {...f("name")} maxLength={80} error={nameErr} /></div></SettingsRow>
        <SettingsRow title="Logo" description="PNG, SVG, JPEG or WebP · cropped square">
          <div className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element -- local data URL preview */}
            {logo ? <img src={logo} alt="Workspace logo" className="size-10 rounded-lg object-cover" /> : <span className="bg-brand-600 inline-flex size-10 items-center justify-center rounded-lg text-sm font-semibold text-white">{v.name.trim()[0]?.toUpperCase() ?? "W"}</span>}
            <input ref={file} type="file" accept="image/png,image/svg+xml,image/jpeg,image/webp" className="sr-only" aria-label="Upload logo" onChange={async (e) => {
              const x = e.target.files?.[0]; e.target.value = "";
              if (!x) return;
              if (x.size > 5_000_000) { toast.error("Logo must be under 5 MB"); return; }
              try { putLogo(await toSquareWebp(x), "Logo updated"); } catch (err) { toast.error(err instanceof Error ? err.message : "Couldn't read that image."); }
            }} />
            <Button variant="secondary" className="h-8 w-fit" text="Upload logo" onClick={() => file.current?.click()} />
            <Button variant="outline" className="h-8 w-fit" text="Remove" disabled={!logo} onClick={() => putLogo(null, "Logo removed")} />
          </div>
        </SettingsRow>
        <SettingsRow title="Legal name" htmlFor="ws-legal"><div className="w-full"><Input {...f("legal")} maxLength={120} error={errs.legalName} /></div></SettingsRow>
      </SettingsSection>
      <SettingsSection title="Reporting" description="Defaults for new runs and leases.">
        <SettingsRow title="Country" htmlFor="ws-country"><div className="w-full"><Select {...f("country")}>{["Rwanda", "Kenya", "Uganda", "Tanzania", "Burundi"].map((c) => <option key={c}>{c}</option>)}</Select></div></SettingsRow>
        <SettingsRow title="Reporting currency" description="Changing currency affects new runs only." htmlFor="ws-currency"><div className="w-full"><Select {...f("currency")}>{CURRENCIES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select></div></SettingsRow>
        <SettingsRow title="Fiscal year end" htmlFor="ws-fye"><div className="w-full"><Select {...f("fye")}><option value="12-31">31 December</option><option value="06-30">30 June</option><option value="03-31">31 March</option></Select></div></SettingsRow>
        <SettingsRow title="Default reporting date" htmlFor="ws-date"><div className="w-full"><Select {...f("date")}><option value="monthly">Month end</option><option value="quarterly">Quarter end</option></Select></div></SettingsRow>
      </SettingsSection>
      <SettingsSection title="Data" description="Fixed at creation. Contact us to change.">
        <SettingsRow title="Workspace ID"><span className="text-content-emphasis flex items-center gap-1 font-mono text-sm">{ws.id}<CopyButton value={ws.id} successMessage="Workspace ID copied" /></span></SettingsRow>
        <SettingsRow title="Data region" description="Contact us to change"><span className="text-content-emphasis flex items-center gap-1.5 text-sm"><Lock className="text-content-subtle size-3.5" aria-hidden />{ws.region}</span></SettingsRow>
        <SettingsRow title="Created"><span className="text-content-emphasis font-mono text-sm">{fmtDate(ws.createdAt)}{ws.owner ? ` · owner ${ws.owner}` : ""}</span></SettingsRow>
      </SettingsSection>
      <SaveBar changes={changes} onDiscard={() => setV(saved)} onSave={() => { if (nameErr && !errs.name) { toast.error(nameErr); return; } upd.mutate({ name: v.name, legalName: v.legal, country: v.country, currency: v.currency, fiscalYearEnd: v.fye, cadence: v.date }, { onSuccess: () => { setErrs({}); toast.success("Workspace profile saved"); }, onError: (e) => { setErrs(e.fields); toast.error(e.message); } }); }} />
    </div>
  );
}
