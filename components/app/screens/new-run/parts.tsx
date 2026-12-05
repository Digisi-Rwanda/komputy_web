"use client";
import { useState } from "react";
import { ChevronDown, ClipboardList } from "lucide-react";
import { cn } from "@/lib/cn";

const TONE = {
  green: "border-s1/30 bg-s1-wash text-s1-ink",
  amber: "border-s2/30 bg-s2-wash text-s2-ink",
  red: "border-s3/30 bg-s3-wash text-s3-ink",
  grey: "border-line bg-off-wash text-body",
};
export type Tone = keyof typeof TONE;

export function Chip({
  tone,
  children,
  className,
}: {
  tone: Tone;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 border px-2 font-mono text-[0.66rem] tracking-[0.05em] whitespace-nowrap uppercase tabular-nums",
        TONE[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Collapsible check group: clipboard icon, title + mono sub, tone chip, chevron. */
export function Group({
  title,
  sub,
  chip,
  tone,
  defaultOpen = true,
  children,
  className,
}: {
  title: React.ReactNode;
  sub?: React.ReactNode;
  chip: React.ReactNode;
  tone: Tone;
  defaultOpen?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className={cn("border-b border-line", className)}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-4 bg-fill/60 px-4 py-3 text-left font-ui hover:bg-fill focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue"
      >
        <ClipboardList
          aria-hidden
          strokeWidth={1.5}
          className="size-5 shrink-0 text-body"
        />
        <span className="flex-1">
          <span className="block text-[0.95rem] font-medium text-ink">
            {title}
          </span>
          {sub && (
            <span className="mt-0.5 block font-mono text-[0.66rem] tracking-[0.05em] text-body uppercase">
              {sub}
            </span>
          )}
        </span>
        <Chip tone={tone}>{chip}</Chip>
        <ChevronDown
          aria-hidden
          strokeWidth={1.5}
          className={cn(
            "size-4 shrink-0 transition-transform motion-reduce:transition-none",
            open && "rotate-180",
          )}
        />
      </button>
      {open && <div className="border-t border-line">{children}</div>}
    </section>
  );
}

export const TH =
  "border-b border-line bg-fill/60 px-3 py-2.5 text-left font-mono text-[0.66rem] font-normal tracking-[0.05em] text-body uppercase whitespace-nowrap";
export const TD = "border-b border-line px-3 py-2.5 align-middle";

/** "1" | "2" | "3" | "off" → stage chip. */
export function StageChip({ s }: { s: string }) {
  const t =
    {
      "1": "border-s1/30 bg-s1-wash text-s1-ink",
      "2": "border-s2/30 bg-s2-wash text-s2-ink",
      "3": "border-s3/30 bg-s3-wash text-s3-ink",
      off: "border-line bg-off-wash text-body",
    }[s] ?? "";
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center border px-2 font-mono text-[0.64rem] tracking-[0.05em] uppercase",
        t,
      )}
    >
      {s === "off" ? "Offbooks" : `Stage ${s}`}
    </span>
  );
}

/** Download text as a file (used for the CSV exports the browser can build itself). */
export function downloadText(name: string, text: string, type = "text/csv") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export const csv = (rows: (string | number)[][]) =>
  rows
    .map((r) =>
      r
        .map((v) =>
          /[",\n]/.test(String(v)) ? `"${String(v).replaceAll('"', '""')}"` : v,
        )
        .join(","),
    )
    .join("\n");
