"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { FileText, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Banner } from "@/components/blocks/dashboard/banner";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { openUrl } from "@/lib/leases/reports";
import { intakeDownload, useIntakeSettings, useSaveSettings, useUploadIntake } from "@/lib/leases/intake";
import { cn } from "@/lib/utils";
import { intakeShell } from "./chooser";
import { ExtractionReview } from "./extraction-review";
import { card, DropZone, useIsAdmin, useWriteBlock } from "./intake-ui";
import { ReviewQueue } from "./review-queue";

const ACCEPT = ".pdf,.docx,.jpg,.jpeg,.png";

/** Navigate within the intake flow by URL so every state deep links. */
export function useIntakeNav() {
  const router = useRouter(), sp = useSearchParams();
  return (p: Record<string, string | null>) => {
    const n = new URLSearchParams(sp);
    for (const [k, v] of Object.entries(p)) if (v == null) n.delete(k); else n.set(k, v);
    router.push(`/leases/new?${n}`);
  };
}

export function UploadContracts() {
  const sp = useSearchParams(), nav = useIntakeNav();
  const code = sp.get("code"), item = sp.get("item");
  if (code && item) return intakeShell("Check extraction", <ExtractionReview code={code} id={item} />);
  if (code) return intakeShell("Upload contracts", <ReviewQueue code={code} />, "Check each lease, approve it, then create the drafts.");
  return intakeShell("Upload contracts", <Upload onDone={(c) => nav({ code: c })} />, "Fields are pulled from each contract; you confirm them against the page they came from.");
}

function Upload({ onDone }: { onDone: (code: string) => void }) {
  const settings = useIntakeSettings(), save = useSaveSettings(), up = useUploadIntake();
  const block = useWriteBlock(), admin = useIsAdmin();
  const [files, setFiles] = useState<File[]>([]);
  const [pct, setPct] = useState<number[]>([]);
  const s = settings.data;
  // 404 while the server side ships, or no API key: extraction can't run.
  const off = settings.isError ? "Contract extraction isn't available on this server yet." : s && !s.configured ? "Contract extraction isn't configured on this server." : s && !s.aiEnabled ? "AI extraction is off for this workspace." : undefined;
  const start = (f: File[]) => {
    setFiles(f);
    setPct(f.map(() => 0));
    up.mutate(
      { kind: "documents", files: f, onProgress: (i, x) => setPct((p) => p.map((v, j) => (j === i ? x : v))) },
      { onSuccess: (c) => { toast.success(`${f.length} contract${f.length > 1 ? "s" : ""} uploaded`); onDone(c); }, onError: (e) => toast.error(e.message) },
    );
  };
  return (
    <div className="flex flex-col gap-5">
      {settings.isPending ? (
        <Skeleton className="h-20 rounded-2xl" />
      ) : s && s.configured && !s.aiEnabled ? (
        <Banner
          variant="info"
          icon={<Sparkles className="text-content-info" />}
          title="Contracts are read by Claude through the Anthropic API."
          description={admin ? "Turn it on to extract fields. Each value links to the page and quote it came from, and you confirm it before anything is saved." : "Ask a workspace owner or admin to turn on AI extraction."}
          action={
            admin && (
              <label className="flex items-center gap-2 text-sm font-medium text-content-emphasis">
                <Switch checked={false} disabled={save.isPending} fn={(v: boolean) => save.mutate({ aiEnabled: v }, { onSuccess: () => toast.success("AI extraction on"), onError: (e) => toast.error(e.message) })} aria-label="Turn on AI extraction" />
                Turn on
              </label>
            )
          }
        />
      ) : off ? (
        <Banner variant="warning" title={off} description="You can still upload contracts on the Komputy Lease Summary form: its fields are read exactly, with no AI." />
      ) : null}
      <DropZone
        accept={ACCEPT}
        max={200}
        title="Drop contracts here or choose files"
        hint="PDF, Word, JPG or PNG · up to 200 files"
        disabled={block ?? (up.isPending ? "Uploading…" : undefined)}
        onFiles={start}
      />
      {files.length > 0 && (
        <ul aria-live="polite" className={cn(card, "max-h-80 divide-y divide-border-subtle overflow-auto")}>
          {files.map((f, i) => (
            <li key={f.name + i} className="flex items-center gap-3 px-4 py-2.5 text-sm">
              <FileText className="size-4 shrink-0 text-content-subtle" />
              <span className="min-w-0 flex-1 truncate text-content-default">{f.name}</span>
              <ProgressBar value={Math.round((pct[i] ?? 0) * 100)} max={100} className="h-1.5 w-24 shrink-0 sm:w-40 [&>div]:bg-brand-600" />
              <span className="w-10 text-right text-xs tabular-nums text-content-subtle">{Math.round((pct[i] ?? 0) * 100)}%</span>
            </li>
          ))}
        </ul>
      )}
      <section className={cn(card, "flex flex-wrap items-center gap-4 p-5")}>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><FileText className="size-5" /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium text-content-emphasis">Want exact values with no AI?</span>
          <span className="block text-xs text-content-subtle">Fill the Komputy Lease Summary form for each contract and upload it here. Its fields are read directly.</span>
        </span>
        <button type="button" onClick={() => openUrl(intakeDownload("summary-form")).catch((e: Error) => toast.error(e.message))} className="text-sm font-medium text-brand-700 hover:underline">Download the form</button>
      </section>
      {up.isError && <Button variant="secondary" className="w-fit" text="Try again" onClick={() => start(files)} />}
    </div>
  );
}
