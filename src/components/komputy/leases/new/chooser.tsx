"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { ArrowRight, FileSpreadsheet, FileText, PenLine } from "lucide-react";
import { toast } from "sonner";
import { PageShell } from "@/components/komputy/shared/page-shell";
import { showCode } from "@/lib/code";
import { openUrl } from "@/lib/leases/reports";
import { intakeDownload } from "@/lib/leases/intake";
import { useLease } from "@/lib/leases/register";
import { LEASE_STEPS, NewLease, primeDraft } from "../new-lease";
import { QueryState } from "../lease-ui";
import { ImportSheet } from "./import-sheet";
import { UploadContracts } from "./upload-contracts";

const CARDS = [
  { mode: "manual", title: "Enter manually", copy: "Type in one lease step by step, with a live schedule preview.", Icon: PenLine, tint: "from-brand-50 to-white text-brand-700", meta: "One lease" },
  { mode: "contracts", title: "Upload contracts", copy: "Drop up to 200 contracts and check each extracted field against the page it came from.", Icon: FileText, tint: "from-[#E8F0FD] to-white text-blue-700", meta: "PDF, Word or scans" },
  { mode: "import", title: "Import a spreadsheet", copy: "Bring many leases from Excel or CSV in our template or any other layout.", Icon: FileSpreadsheet, tint: "from-[#FDF3E2] to-white text-amber-700", meta: "Excel or CSV" },
] as const;

/** Icon tile with a soft paper stack behind it. */
function Tile({ Icon, tint }: { Icon: (typeof CARDS)[number]["Icon"]; tint: string }) {
  return (
    <span aria-hidden className={`relative flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br ring-1 ring-navy-900/5 ${tint}`}>
      <span className="absolute inset-2 translate-x-1.5 -translate-y-1.5 rotate-6 rounded-lg bg-current opacity-10" />
      <Icon className="relative size-6" strokeWidth={1.75} />
    </span>
  );
}

export const intakeShell = (title: string, children: ReactNode, description?: ReactNode) => (
  <IntakeShell title={title} description={description}>{children}</IntakeShell>
);

const MODE_NAME: Record<string, string> = { contracts: "Upload contracts", import: "Import a spreadsheet", manual: "Enter manually" };

/** Intake frame: the back arrow and breadcrumb follow the query state (mode, then batch, then item), one level up at a time. */
function IntakeShell({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) {
  const sp = useSearchParams();
  const mode = sp.get("mode"), code = sp.get("code"), item = sp.get("item");
  const at = (keep: Record<string, string | null>) => {
    const q = new URLSearchParams(Object.entries(keep).filter(([, v]) => v) as [string, string][]).toString();
    return `/leases/new${q ? `?${q}` : ""}`;
  };
  const crumbs: { name: string; href?: string }[] = [{ name: "Lease Accounting", href: "/leases" }, { name: "New lease", href: "/leases/new" }];
  if (mode && MODE_NAME[mode]) crumbs.push({ name: MODE_NAME[mode], href: at({ mode }) });
  if (code) crumbs.push({ name: `Batch ${showCode(code)}`, href: at({ mode, code, step: "review" }) });
  if (item) crumbs.push({ name: "Lease" });
  crumbs[crumbs.length - 1] = { name: crumbs[crumbs.length - 1].name };
  const parent = crumbs.length > 2 ? crumbs[crumbs.length - 2] : undefined;
  const back = parent?.href ? { href: parent.href, label: parent.name } : title === "New lease" ? false : { href: "/leases/new", label: "New lease" };
  return (
    <PageShell title={title} description={description} breadcrumbs={title === "New lease" ? crumbs.slice(0, 2).map((c, i) => (i === 1 ? { name: c.name } : c)) : crumbs} back={back}>
      {children}
    </PageShell>
  );
}

/** /leases/new: chooser, or ?mode=manual|contracts|import, or ?draft=<leaseId>&step=N to resume a prefilled draft. */
export function NewLeaseEntry() {
  const sp = useSearchParams();
  const draft = sp.get("draft"), mode = sp.get("mode");
  if (draft) return <DraftResume id={draft} step={Number(sp.get("step") ?? 2)} />;
  if (mode === "manual") return <NewLease step="contract" />;
  if (mode === "contracts") return <UploadContracts />;
  if (mode === "import") return <ImportSheet />;
  return intakeShell(
    "New lease",
    <div className="flex flex-col gap-6">
      <ul className="grid gap-4 md:grid-cols-3">
        {CARDS.map((c) => (
          <li key={c.mode} className="flex">
            <Link
              href={`/leases/new?mode=${c.mode}`}
              className="group flex w-full flex-col gap-4 rounded-[20px] bg-bg-default p-6 shadow-card ring-1 ring-navy-900/5 transition-[box-shadow,transform] duration-200 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none md:min-h-56"
            >
              <Tile Icon={c.Icon} tint={c.tint} />
              <span className="flex flex-col gap-1.5">
                <span className="font-display text-lg font-semibold tracking-[-0.02em] text-content-emphasis">{c.title}</span>
                <span className="text-sm text-content-subtle">{c.copy}</span>
              </span>
              <span className="mt-auto flex items-center justify-between pt-2 text-xs font-medium text-content-subtle">
                {c.meta}
                <ArrowRight className="size-4 text-brand-700 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-xs text-content-subtle">
        Every path ends as a draft lease in the normal approval flow. Need exact values without AI? Use the{" "}
        <button type="button" onClick={() => openUrl(intakeDownload("summary-form")).catch((e: Error) => toast.error(e.message))} className="font-medium text-brand-700 hover:underline" >Komputy Lease Summary form</button> or the{" "}
        <button type="button" onClick={() => openUrl(intakeDownload("template")).catch((e: Error) => toast.error(e.message))} className="font-medium text-brand-700 hover:underline" >spreadsheet template</button>.
      </p>
    </div>,
    "Pick how this lease reaches Komputy.",
  );
}

/** Loads a draft created from a contract, primes the wizard with it, then jumps to the requested step (1 based). */
function DraftResume({ id, step }: { id: string; step: number }) {
  const router = useRouter();
  const q = useLease(id);
  useEffect(() => {
    if (!q.data) return;
    primeDraft(q.data);
    router.replace(`/leases/new/${LEASE_STEPS[Math.min(Math.max(step, 1), LEASE_STEPS.length) - 1]}`);
  }, [q.data]); // eslint-disable-line react-hooks/exhaustive-deps
  return intakeShell("New lease", <QueryState q={q} className="h-96">{null}</QueryState>);
}
