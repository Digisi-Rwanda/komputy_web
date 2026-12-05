"use client";
import { useRef, useState } from "react";
import { CheckSquare, Download, FileText, Upload, X } from "lucide-react";
import { HATCH } from "../atoms/Frame";
import { cn } from "@/lib/cn";
import { ProgressBar } from "../atoms/Misc";

/** Drop zone using native drag events. `compact` = slim "drop to replace" bar. `forceDrag` pins the drag look (for reviews/P13);
 *  `ghost` names the file card shown floating in the drag look. `label` overrides the main line; compact shows `hint` only when passed. */
export function Dropzone({ onFiles, accept = ".xlsx,.csv", hint, label, ghost, compact, forceDrag, multiple = true, className }: { onFiles: (f: File[]) => void; accept?: string; hint?: string; label?: React.ReactNode; ghost?: string; compact?: boolean; forceDrag?: boolean; multiple?: boolean; className?: string }) {
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const drag = over || forceDrag;
  const take = (list: FileList | null) => list?.length && onFiles(Array.from(list));
  const h = hint ?? (compact ? undefined : "Up to 10 files · 25 MB each");
  return (
    <div
      onDragEnter={(e) => (e.preventDefault(), setOver(true))}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOver(false)}
      onDrop={(e) => (e.preventDefault(), setOver(false), take(e.dataTransfer.files))}
      className={cn("relative flex flex-col items-center border border-dashed text-center font-ui transition-colors", compact ? "px-4 py-2.5" : "px-6 py-7", drag ? "border-blue bg-wash" : "border-line-blue bg-white hover:bg-wash/50", className)}
    >
      <span className={cn("grid place-items-center", compact ? "mb-1" : "mb-2.5 size-7 bg-blue text-white")}>
        <Upload aria-hidden strokeWidth={compact ? 1.5 : 2} className={cn(compact ? "size-4 text-blue" : "size-4")} />
      </span>
      <p className={cn("text-ink", compact ? "text-sm" : "text-[0.95rem] font-medium")}>
        {over ? "Release to upload" : label ? <>{label} · or </> : compact ? "Drop to replace or " : `Drop ${accept.replaceAll(",", " / ")} files to add them or `}
        {!over && (
          <button type="button" onClick={() => input.current?.click()} className="font-normal text-blue underline underline-offset-2 hover:text-blue-hover focus-visible:outline-2 focus-visible:outline-blue">browse</button>
        )}
      </p>
      {h && <p className="mt-1 font-mono text-[0.66rem] tracking-[0.05em] text-body uppercase">{h}</p>}
      {drag && ghost && (
        <span aria-hidden className="absolute top-1/2 right-[12%] hidden -translate-y-1/2 rotate-[-2deg] md:block">
          <span className={cn("absolute top-1 left-1 size-full border border-ink/20", HATCH)} />
          <span className="relative flex h-11 w-56 items-center gap-2.5 border border-line-2 bg-white px-3 text-sm text-ink"><FileText strokeWidth={1.5} className="size-4 text-body" />{ghost}</span>
        </span>
      )}
      <input ref={input} type="file" hidden accept={accept} multiple={multiple} onChange={(e) => (take(e.target.files), (e.target.value = ""))} />
    </div>
  );
}

export type FileState = "ready" | "uploading" | "queued" | "error";

/** One uploaded file. `eta` follows the % while uploading ("3S LEFT"); `onDownload` adds a download icon; `actions` appends extra controls. */
export function FileRow({ name, meta, state, progress = 0, eta, error, onRemove, onReplace, onDownloadErrors, onDownload, actions, className }: { name: string; meta?: string; state: FileState; progress?: number; eta?: string; error?: string; onRemove?: () => void; onReplace?: () => void; onDownloadErrors?: () => void; onDownload?: () => void; actions?: React.ReactNode; className?: string }) {
  const sm = "h-8 border border-line-2 bg-white px-3 font-mono text-[0.68rem] tracking-[0.04em] uppercase hover:border-ink focus-visible:outline-2 focus-visible:outline-blue inline-flex items-center gap-1.5";
  const ic = "grid size-8 place-items-center text-body hover:text-ink focus-visible:outline-2 focus-visible:outline-blue";
  return (
    <div className={cn("flex items-center gap-3 border-b border-line bg-white px-4 py-2.5 font-ui", state === "uploading" && "bg-wash/60", state === "error" && "bg-s3-wash", className)}>
      {state === "error" ? <span className="grid size-6 shrink-0 place-items-center bg-s3 font-mono text-xs font-bold text-white" aria-label="Error">!</span> : <FileText aria-hidden strokeWidth={1.5} className="size-5 shrink-0 text-body" />}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-ink">{name}</p>
        {meta && <p className="mt-0.5 truncate font-mono text-[0.64rem] tracking-[0.03em] text-body uppercase">{meta}</p>}
      </div>
      {state === "uploading" && (
        <>
          <ProgressBar value={progress} label={`Uploading ${name}`} className="w-28" />
          <span className="w-24 font-mono text-[0.7rem] text-ink tabular-nums uppercase">{Math.round(progress)}%{eta && ` · ${eta}`}</span>
        </>
      )}
      {state === "ready" && <span className="inline-flex h-6 items-center gap-1.5 border border-s1/30 bg-s1-wash px-2 font-mono text-[0.66rem] tracking-[0.05em] text-s1-ink uppercase"><CheckSquare aria-hidden strokeWidth={2} className="size-3" />Ready</span>}
      {state === "queued" && <span className="inline-flex h-6 items-center gap-1.5 border border-line bg-off-wash px-2 font-mono text-[0.66rem] tracking-[0.05em] text-body uppercase"><span aria-hidden className="size-2 bg-off" />Queued</span>}
      {state === "error" && error && <span className="font-mono text-[0.68rem] tracking-[0.04em] text-bad uppercase">{error}</span>}
      {state === "error" && onReplace && <button type="button" onClick={onReplace} className={sm}>Replace file</button>}
      {state === "error" && onDownloadErrors && <button type="button" onClick={onDownloadErrors} className={sm}>Download errors.csv</button>}
      {actions}
      {onDownload && <button type="button" aria-label={`Download ${name}`} onClick={onDownload} className={ic}><Download strokeWidth={1.5} className="size-4" /></button>}
      {onRemove && (
        <button type="button" aria-label={`Remove ${name}`} onClick={onRemove} className={ic}>
          <X strokeWidth={1.5} className="size-4" />
        </button>
      )}
    </div>
  );
}
