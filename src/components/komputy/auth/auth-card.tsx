import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "brand" | "positive" | "warning" | "negative";
const TONES: Record<Tone, string> = {
  brand: "border-brand-200 bg-brand-50 text-brand-600",
  positive: "border-green-200 bg-green-50 text-green-600",
  warning: "border-amber-200 bg-amber-50 text-amber-600",
  negative: "border-red-200 bg-red-50 text-red-600",
};

/** Centred auth card (dub login style) with optional icon tile, title and description. */
export function AuthCard({ title, sub, icon, tone = "brand", wide, children, className }: { title: ReactNode; sub?: ReactNode; icon?: ReactNode; tone?: Tone; wide?: boolean; children?: ReactNode; className?: string }) {
  return (
    <section className={cn("w-full rounded-2xl border border-border-subtle bg-bg-default/90 p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_32px_-12px_rgba(124,58,237,0.18)] backdrop-blur-sm sm:p-8", wide ? "max-w-[600px]" : "max-w-[420px]", className)}>
      {icon && <span className={cn("mx-auto mb-5 flex size-12 items-center justify-center rounded-xl border [&_svg]:size-5", TONES[tone])}>{icon}</span>}
      <div className={cn("mb-6", icon && "text-center")}>
        <h1 className="font-display text-xl font-semibold text-content-emphasis">{title}</h1>
        {sub && <p className="mt-1.5 text-pretty text-sm text-content-subtle">{sub}</p>}
      </div>
      {children}
    </section>
  );
}

/** "What you get" column beside the sign up and verify cards. */
export function WhatYouGet({ children }: { children: ReactNode }) {
  return (
    <div className="flex w-full max-w-[880px] flex-col items-center gap-10 lg:flex-row lg:items-start lg:justify-center">
      <aside className="hidden w-60 shrink-0 flex-col gap-3 pt-10 lg:flex">
        <p className="text-sm font-semibold text-content-emphasis">What you get</p>
        {["14 day free trial", "Sample data to try instantly", "No card required", "Add more services later, same login"].map((t) => (
          <p key={t} className="flex items-start gap-2 text-sm text-content-subtle">
            <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-600"><Check aria-hidden className="size-3" strokeWidth={3} /></span>{t}
          </p>
        ))}
      </aside>
      {children}
    </div>
  );
}

/** Inline form message. */
export function FormAlert({ tone = "negative", children }: { tone?: "negative" | "warning" | "positive"; children: ReactNode }) {
  return (
    <div role={tone === "negative" ? "alert" : "status"} className={cn("rounded-lg border px-3 py-2.5 text-sm", tone === "negative" ? "border-red-200 bg-red-50 text-red-800" : tone === "warning" ? "border-amber-200 bg-amber-50 text-amber-900" : "border-green-200 bg-green-50 text-green-800")}>
      {children}
    </div>
  );
}

/** Label + control + error, consistent spacing. */
export function Field({ label, htmlFor, required, help, error, aside, children }: { label: ReactNode; htmlFor: string; required?: boolean; help?: ReactNode; error?: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <label htmlFor={htmlFor} className="text-sm font-medium text-content-emphasis">{label}{required && <span className="text-red-500"> *</span>}</label>
        {aside}
      </div>
      {children}
      {error ? <p id={`${htmlFor}-err`} role="alert" className="text-xs text-content-error">{error}</p> : help && <p className="text-xs text-content-subtle">{help}</p>}
    </div>
  );
}

export const authLink = "font-medium text-brand-600 underline-offset-2 hover:underline";
