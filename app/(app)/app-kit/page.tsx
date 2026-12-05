"use client";
import { useState } from "react";
import { Calculator, Copy, FileText, Inbox, MoreVertical, Plus, Download, X, CheckCircle2, Filter, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/app/atoms/Button";
import { Checkbox, DateField, Field, Input, NumberStepper, Radio, SearchInput, Select, Switch, Textarea } from "@/components/app/atoms/Field";
import { PlusMarks } from "@/components/app/atoms/Frame";
import { Avatar, IconBox, Label, ProgressBar, QuotaMeter, Skeleton } from "@/components/app/atoms/Misc";
import { Compact, Delta, EngineTag, Kbd, Money, MonoId } from "@/components/app/atoms/Numbers";
import { Spinner } from "@/components/app/atoms/Spinner";
import { STATUS, StatusChip, type Status } from "@/components/app/atoms/StatusChip";
import { Tooltip } from "@/components/app/atoms/Tooltip";
import { Banner, BulkBar, EmptyState, KpiCard, ListRow, SummaryStrip } from "@/components/app/molecules/Cards";
import { AcceptBox, CheckGroup, CheckRow } from "@/components/app/molecules/Checks";
import { DensityToggle, FacetMenu, FilterChip, Pagination, Segmented, Tabs, type Density } from "@/components/app/molecules/Controls";
import { Halftone } from "@/components/app/molecules/Halftone";
import { ConfirmModal, Menu, Popover, Sheet } from "@/components/app/molecules/Overlays";
import { DatasetHeader, MacroStepper, SubStepper } from "@/components/app/molecules/Steppers";
import { toast } from "@/components/app/molecules/Toast";
import { Dropzone, FileRow } from "@/components/app/molecules/Upload";
import { runs } from "@/lib/app/fixtures";

function Cell({ n, title, children, className = "" }: { n: number; title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`relative min-w-0 border-r border-b border-line p-5 ${className}`}>
      <PlusMarks />
      <Label as="h2" className="mb-4">{n} {title}</Label>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3">{children}</div>
    </section>
  );
}

const soon = () => toast("Connects to the API in the next step");

export default function AppKit() {
  const [on, setOn] = useState(true);
  const [num, setNum] = useState(3);
  const [tab, setTab] = useState("checks");
  const [seg, setSeg] = useState("corporate");
  const [dens, setDens] = useState<Density>("comfortable");
  const [facet, setFacet] = useState<string[]>(["needs_review"]);
  const [accept, setAccept] = useState(false);
  const [page, setPage] = useState(1);
  const [sel, setSel] = useState(2);
  const [files, setFiles] = useState<string[]>([]);

  return (
    <div className="mx-auto max-w-[1360px]">
      <header className="relative flex flex-wrap items-end justify-between gap-4 border border-line px-5 py-5">
        <PlusMarks />
        <Label>Design system · Components · v1</Label>
        <h1 className="font-display text-[2rem] leading-none tracking-[-0.04em]">Dashboard building blocks</h1>
      </header>
      <div className="grid border-l border-line md:grid-cols-2 xl:grid-cols-4">
        <Cell n={1} title="Buttons">
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" onClick={soon}>New run <Plus className="size-3.5" /></Button>
            <Button>Export <Download className="size-3.5" /></Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="ghost">Cancel</Button>
            <Button variant="danger">Delete draft</Button>
          </div>
          <div className="flex gap-2">
            <Button variant="icon" aria-label="More"><MoreVertical strokeWidth={1.5} className="size-4" /></Button>
            <Button variant="icon" aria-label="Close"><X strokeWidth={1.5} className="size-4" /></Button>
            <Button variant="icon" aria-label="Copy"><Copy strokeWidth={1.5} className="size-4" /></Button>
          </div>
          <div><Button variant="primary" loading>Computing</Button></div>
          <div><Button disabledReason="Tick ‘I have reviewed’ to accept the PD review items">Continue to LGD →</Button></div>
        </Cell>

        <Cell n={2} title="Inputs">
          <Field label="Run name" id="kit-name"><Input id="kit-name" defaultValue="Dec 2026 month end" /></Field>
          <SearchInput placeholder="Search runs" />
          <div className="flex gap-2">
            <Select aria-label="Currency" defaultValue="USD" className="w-24"><option>USD</option><option>RWF</option></Select>
            <DateField aria-label="Reporting date" defaultValue="2026-09-30" className="flex-1" />
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Checkbox defaultChecked aria-label="Checked" />
            <Checkbox aria-label="Unchecked" />
            <Radio name="kit-r" defaultChecked aria-label="On" />
            <Radio name="kit-r" aria-label="Off" />
            <Switch checked={on} onChange={setOn} label="Notify reviewers" />
          </div>
          <Textarea placeholder="Note for reviewer" maxLength={280} />
          <div className="flex items-start gap-3">
            <NumberStepper value={num} onChange={setNum} min={0} label="Segments" />
            <Field error="Required" className="flex-1"><Input aria-invalid aria-label="Required field" /></Field>
          </div>
        </Cell>

        <Cell n={3} title="Status chips">
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(STATUS) as Status[]).map((s) => <StatusChip key={s} status={s} />)}
          </div>
        </Cell>

        <Cell n={4} title="Numbers & IDs">
          <p className="font-display text-[1.8rem] leading-none"><Money value={12846210.55} /></p>
          <Compact value={31_500_000} className="text-lg" />
          <Delta value={0.4} unit="pts" />
          <Delta value={-0.2} suffix="vs previous run" />
          <MonoId>RUN-0142</MonoId>
          <span className="font-mono text-sm text-body">sha256 4d42…3ae6</span>
          <div className="flex items-center gap-3"><EngineTag /><Kbd>⌘K</Kbd><Kbd>/</Kbd></div>
          <div className="flex items-center gap-3"><Avatar name="Aline Mugisha" /><Avatar name="Eric Uwase" tone="grey" /><IconBox icon={FileText} /><Spinner className="text-blue" /></div>
          <ProgressBar value={64} label="Upload" />
          <QuotaMeter used={7} total={20} label="Runs this month" />
        </Cell>

        <Cell n={5} title="KPI cards">
          <KpiCard icon={Calculator} label="Total ECL" caption="USD 12,870,552.81 previous run" value={<Money value={12846210.55} />} footer={<Delta value={-0.2} suffix="vs previous run" invert />} />
          <KpiCard stage="s1" label="Stage 1 · Performing" value={<Money value={2104880.12} currency={null} />} caption="71.4% of exposure · coverage 0.53%" />
        </Cell>

        <Cell n={6} title="Upload">
          <DatasetHeader code="PD" title="Probability of Default" tag="Multi-file" sub="Monthly loan listings, multiple files are combined" action={<Button size="sm">Template ↓</Button>} />
          <Dropzone onFiles={(f) => setFiles(f.map((x) => x.name))} />
          <Dropzone compact onFiles={(f) => setFiles(f.map((x) => x.name))} />
          <FileRow name="PD_2025_Jan_Feb.xlsx" meta="8 KB · 1 sheet" state="ready" onRemove={soon} />
          <FileRow name="PD_2025_Mar_Apr.xlsx" state="uploading" progress={64} />
          <FileRow name="PD_2025_Jun.xlsx" state="queued" />
          <FileRow name="PD_2025_May.xlsx" state="error" error="Missing column: Staging" onReplace={soon} onDownloadErrors={soon} />
          {files.map((f) => <FileRow key={f} name={f} state="ready" />)}
        </Cell>

        <Cell n={7} title="Check rows">
          <CheckRow status="review" code="EC-16" title="Cure rate sanity" body="Cure rate outside the configured 2.0%-90.0% band for Corporate (0.0%). The cure rate feeds LGD, so an implausible value moves ECL directly." />
          <CheckGroup
            title="Business & statistical checks"
            checks={[
              { code: "EC-11", title: "Chronological month coverage", status: "pass" },
              { code: "EC-12", title: "Stage values recognised", status: "pass" },
              { code: "EC-16", title: "Cure rate sanity", status: "review" },
              { code: "EC-03", title: "Required column missing", status: "block", body: "‘Staging’ not found in PD_2025_Mar_Apr.xlsx (sheet ‘Loans’)." },
            ]}
          />
        </Cell>

        <Cell n={8} title="Summary strips">
          <SummaryStrip passed={14} review={2} blocking={0}>Read the items to review, then accept them below.</SummaryStrip>
          <SummaryStrip passed={21} review={0} blocking={0} />
          <SummaryStrip passed={12} review={1} blocking={2} />
          <AcceptBox checked={accept} onChange={setAccept} label="I have reviewed the PD checks and accept these actions">
            <b className="text-ink">2 PD checks to review.</b> The listed loans are excluded or adjusted exactly as described and written to the Exception Report.
          </AcceptBox>
        </Cell>

        <Cell n={9} title="Banners">
          <Banner tone="info" closable action={<Button variant="ghost" size="sm" className="text-blue">Set up</Button>}><b>Turn on two step verification.</b> Your workspace requires it to sign off runs.</Banner>
          <Banner tone="danger" closable action={<Button variant="ghost" size="sm" className="text-bad">Contact sales</Button>}>Lease Accounting is view only. You can still export your data.</Banner>
          <Banner tone="success" closable>RUN-0142 signed off by Jean Habimana.</Banner>
          <Banner tone="warning" closable>This run was computed with 4 accepted warnings.</Banner>
        </Cell>

        <Cell n={10} title="Tabs & filters">
          <Tabs value={tab} onChange={setTab} items={[{ value: "checks", label: "Checks", count: 2 }, { value: "loans", label: "Loans" }, { value: "pd", label: "PD term structure" }]} />
          <Segmented value={seg} onChange={setSeg} label="Segment" items={[{ value: "corporate", label: "Corporate" }, { value: "retail", label: "Retail" }, { value: "sme", label: "SME" }]} />
          <div className="flex flex-wrap gap-2">
            <Button size="sm"><Filter className="size-3" /> Filter</Button>
            <FacetMenu label="Status" selected={facet} onChange={setFacet} options={[{ value: "needs_review", label: "Needs review", count: 1 }, { value: "draft", label: "Draft", count: 1 }, { value: "signed_off", label: "Signed off", count: 3 }, { value: "failed", label: "Failed", count: 1 }]} />
          </div>
          {facet.length > 0 && <div><FilterChip label="Status" value={`${facet.length} selected`} onRemove={() => setFacet([])} /></div>}
          <DensityToggle value={dens} onChange={setDens} />
        </Cell>

        <Cell n={11} title="Steppers">
          <MacroStepper steps={["Data", "Review", "Compute", "Results"]} current={1} />
          <SubStepper vertical items={[{ code: "PD", name: "Probability of Default", state: "done" }, { code: "LGD", name: "Loss Given Default", state: "current" }, { code: "EAD", name: "Exposure at Default", state: "todo" }]} />
        </Cell>

        <Cell n={12} title="Table">
          <table className="w-full font-ui text-xs">
            <thead className="font-mono text-[0.6rem] tracking-[0.05em] text-subtle uppercase">
              <tr className="border-b border-line text-left"><th className="py-2 pl-2 font-normal">Run</th><th className="font-normal">Status</th><th className="pr-2 text-right font-normal">Total ECL</th></tr>
            </thead>
            <tbody>
              {runs.slice(0, 5).map((r, i) => (
                <tr key={r.id} onClick={() => setSel(i)} aria-selected={sel === i} className="cursor-pointer border-b border-line hover:bg-fill aria-selected:bg-wash aria-selected:shadow-[inset_2px_0_var(--color-blue)]">
                  <td className="py-2 pl-2"><span className="block font-mono">{r.id}</span><span className="text-subtle">{r.name}</span></td>
                  <td><StatusChip status={r.status} className="h-5 px-1.5 text-[0.58rem]" /></td>
                  <td className="pr-2 text-right font-mono tabular-nums">{r.totalEcl ? r.totalEcl.toLocaleString("en-US", { minimumFractionDigits: 2 }) : "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={page} pageSize={20} total={897} onChange={setPage} />
        </Cell>

        <Cell n={13} title="List rows">
          <div>
            <ListRow unread lead={<IconBox icon={FileText} size={28} />} title="RUN-0141 is ready for your sign off" sub="Submitted by Jean Habimana · 12 min ago" action={<Button variant="primary" size="sm">Review</Button>} />
            <ListRow lead={<Avatar name="Aline Mugisha" size={28} tone="grey" />} title="Aline Mugisha" sub="Lease submit · LSE-0087 · 09:12" />
            <ListRow lead={<Avatar name="Eric Uwase" size={28} />} title="Eric Uwase" sub="eric.uwase@kivubank.rw" action={<span className="flex items-center gap-2"><StatusChip status="review">Reviewer</StatusChip><CheckCircle2 className="size-4 text-s1" /></span>} />
          </div>
        </Cell>

        <Cell n={14} title="Overlays">
          <div className="flex flex-wrap gap-2">
            <Menu trigger={<Button>Run menu</Button>} align="start" items={[{ label: "Open", kbd: "Ctrl+O" }, { label: "Duplicate as new run", kbd: "Ctrl+D" }, { label: "Rerun", kbd: "Ctrl+R" }, { label: "Compare with…", kbd: "Ctrl+K" }, "separator", { label: "Archive", kbd: "Ctrl+A" }, { label: "Delete draft", danger: true, onSelect: soon }]} />
            <Tooltip content="Copy run ID"><Button variant="icon" aria-label="Copy run ID"><Copy className="size-4" strokeWidth={1.5} /></Button></Tooltip>
            <Popover trigger={<Button>Popover</Button>}><p className="max-w-56 font-ui text-sm text-body">Popovers use the hatched shadow, never a drop shadow.</p></Popover>
          </div>
          <div className="flex flex-wrap gap-2">
            <ConfirmModal trigger={<Button variant="primary">Sign off…</Button>} title="Sign off RUN-0142?" description="This locks the run and its results. Your name and time are recorded in the audit trail." confirmLabel="Sign off" onConfirm={soon} />
            <Sheet trigger={<Button><SlidersHorizontal className="size-3.5" /> Sheet</Button>} title="Signed off run RUN-0142" description="Aline Mugisha · 2 Oct 2026 09:14 UTC" footer={<Button variant="primary">View run →</Button>}>
              <p className="font-ui text-sm text-body">Detail content goes here.</p>
            </Sheet>
          </div>
          <div className="relative h-24 border border-line"><BulkBar count={3} onClear={soon} className="absolute bottom-3 left-3"><Button size="sm" variant="ghost" className="text-white hover:bg-white/10">Export</Button><Button size="sm" variant="ghost" className="text-white hover:bg-white/10">Archive</Button></BulkBar></div>
        </Cell>

        <Cell n={15} title="Empty state">
          <EmptyState icon={Inbox} title="No ECL runs yet" actions={<><Button variant="primary">New run +</Button><Button>Try with sample data</Button><Button variant="ghost">Download templates ↓</Button></>}>
            Upload PD, LGD and EAD workbooks to compute your first provision.
          </EmptyState>
        </Cell>

        <Cell n={16} title="Loading & art">
          <div className="flex gap-3 border border-line p-4"><Skeleton className="size-8" /><div className="grid flex-1 gap-2"><Skeleton className="w-24" /><Skeleton className="h-6 w-40" /><Skeleton className="w-32" /></div></div>
          {[0, 1, 2].map((i) => <Skeleton key={i} className="h-4" />)}
          <div className="grid grid-cols-4 gap-2">
            {(["bars", "building", "gauge", "shield"] as const).map((v) => <Halftone key={v} variant={v} />)}
          </div>
        </Cell>
      </div>
    </div>
  );
}
