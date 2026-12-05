import { CircleDashed, Check, Lock } from "lucide-react";
import { cn } from "@/lib/cn";
import { Spinner } from "./Spinner";

const TONE = {
  grey: "bg-off-wash text-body border-line",
  blue: "bg-wash text-blue border-line-blue",
  green: "bg-s1-wash text-s1-ink border-s1/30",
  amber: "bg-s2-wash text-s2-ink border-s2/30",
  red: "bg-s3-wash text-s3-ink border-s3/30",
  outline: "bg-white text-ink border-line-2",
};
const SQ = { s1: "bg-s1", s2: "bg-s2", s3: "bg-s3", off: "bg-off", blue: "bg-blue", grey: "bg-off" };
type Lead = keyof typeof SQ | "spin" | "check" | "lock" | "dash";

/** One map for every state the app shows. */
export const STATUS = {
  // run states
  draft: ["Draft", "grey"],
  validating: ["Validating", "blue", "dash"],
  needs_fixing: ["Needs fixing", "red"],
  queued: ["Queued", "grey", "grey"],
  computing: ["Computing", "blue", "spin"],
  complete: ["Complete", "green", "s1"],
  needs_review: ["Needs review", "amber", "s2"],
  returned: ["Returned", "amber", "s2"],
  signed_off: ["Signed off", "green", "check"],
  failed: ["Failed", "red", "s3"],
  archived: ["Archived", "grey", "grey"],
  // checks
  pass: ["Pass", "green", "check"],
  review: ["Review", "amber", "check"],
  block: ["Block", "red", "check"],
  // stages
  stage1: ["Stage 1", "outline", "s1"],
  stage2: ["Stage 2", "outline", "s2"],
  stage3: ["Stage 3", "outline", "s3"],
  offbooks: ["Offbooks", "outline", "off"],
  // products
  active: ["Active", "green", "blue"],
  trial_ended: ["Trial ended", "amber", "grey"],
  soon: ["Soon", "outline", "lock"],
  // leases
  approved: ["Approved", "green", "check"],
  modified: ["Modified", "blue"],
  expiring: ["Expiring", "amber", "s2"],
  pending: ["Pending", "amber"],
  terminated: ["Terminated", "red"],
} as const satisfies Record<string, readonly [string, keyof typeof TONE, Lead?]>;
export type Status = keyof typeof STATUS;

export function StatusChip({ status, children, className }: { status: Status; children?: React.ReactNode; className?: string }) {
  const [label, tone, lead] = STATUS[status] as readonly [string, keyof typeof TONE, Lead?];
  return (
    <span className={cn("inline-flex h-6 items-center gap-1.5 border px-2 font-mono text-[0.68rem] tracking-[0.05em] whitespace-nowrap uppercase", TONE[tone], className)}>
      {lead === "spin" ? <Spinner className="size-2.5" label={label} /> : lead === "check" ? <Check aria-hidden strokeWidth={2.5} className="size-3" /> : lead === "lock" ? <Lock aria-hidden strokeWidth={2} className="size-3" /> : lead === "dash" ? <CircleDashed aria-hidden className="size-3" /> : lead ? <span aria-hidden className={cn("size-2", SQ[lead])} /> : null}
      {children ?? label}
    </span>
  );
}
