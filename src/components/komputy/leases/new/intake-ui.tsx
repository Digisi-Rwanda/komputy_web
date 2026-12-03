"use client";

import { useState, type ReactNode } from "react";
import { CloudUpload } from "lucide-react";
import { toast } from "sonner";
import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import { useSession } from "@/lib/auth/session";
import type { FieldValue, IntakeItem } from "@/lib/leases/intake";
import { cn } from "@/lib/utils";
import type { Tone } from "@/types/ui";

export const ITEM_STATUS: Record<IntakeItem["status"], [Tone, string]> = {
  extracting: ["info", "Reading"],
  ready: ["positive", "Ready"],
  needs_review: ["warning", "Needs review"],
  error: ["negative", "Error"],
  approved: ["info", "Approved"],
  created: ["neutral", "Created"],
};
export const StatusChip = ({ s }: { s: IntakeItem["status"] }) => <ToneBadge tone={ITEM_STATUS[s][0]}>{ITEM_STATUS[s][1]}</ToneBadge>;

const DOT = { high: "bg-brand-500", medium: "bg-amber-400", low: "bg-red-500" } as const;
/** Confidence dot with an accessible label. */
export function ConfDot({ v }: { v?: FieldValue }) {
  const c = v?.source === "user" ? null : v?.confidence;
  if (!c) return null;
  return <span role="img" aria-label={`${c} confidence`} title={`${c} confidence`} className={cn("inline-block size-2 shrink-0 rounded-full", DOT[c])} />;
}

/** Why the user can't change anything here, or undefined (owner/admin or a leases preparer, workspace not suspended). */
export function useWriteBlock() {
  const { role, user, data } = useSession();
  if (data?.suspended) return "This workspace is view only";
  const admin = role === "owner" || role === "admin";
  return admin || ["preparer", "reviewer", "poster"].includes(user.leases) ? undefined : "Your role is view only for leases";
}
export const useIsAdmin = () => ["owner", "admin"].includes(useSession().role);

/** Multi file drop zone (click or drop; keyboard reaches the hidden input through the label). */
export function DropZone({ accept, max, hint, title, disabled, onFiles }: { accept: string; max: number; hint: ReactNode; title: string; disabled?: string; onFiles: (f: File[]) => void }) {
  const [over, setOver] = useState(false);
  const exts = accept.split(",");
  const take = (list: FileList | null) => {
    const all = Array.from(list ?? []);
    const ok = all.filter((f) => exts.some((e) => f.name.toLowerCase().endsWith(e)));
    if (ok.length < all.length) toast.error(`Skipped ${all.length - ok.length} file(s): only ${exts.join(", ")}`);
    if (ok.length > max) return void toast.error(`Up to ${max} file${max > 1 ? "s" : ""} at a time.`);
    if (ok.length) onFiles(ok);
  };
  return (
    <label
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); if (!disabled) take(e.dataTransfer.files); }}
      className={cn(
        "flex min-h-44 cursor-pointer flex-col items-center justify-center gap-3 rounded-[20px] border-2 border-dashed border-navy-900/10 bg-bg-default px-6 py-8 text-center transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500 motion-reduce:transition-none",
        over ? "border-brand-500 bg-brand-50" : "hover:border-brand-400 hover:bg-bg-muted",
        disabled && "cursor-not-allowed opacity-60",
      )}
    >
      <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 ring-1 ring-brand-600/10">
        <CloudUpload className="size-5" />
      </span>
      <span className="text-sm font-medium text-content-emphasis">{disabled ?? title}</span>
      <span className="text-xs text-content-subtle">{hint}</span>
      <input type="file" className="sr-only" multiple={max > 1} accept={accept} disabled={!!disabled} onChange={(e) => { take(e.target.files); e.target.value = ""; }} />
    </label>
  );
}

export const card = "rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5";
