import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { AuthBack } from "./auth-back";

type Tone = "brand" | "positive" | "warning" | "negative";
const TONES: Record<Tone, string> = {
  brand: "border-brand-200 bg-brand-50 text-brand-600",
  positive: "border-green-200 bg-green-50 text-green-600",
  warning: "border-amber-200 bg-amber-50 text-amber-600",
  negative: "border-red-200 bg-red-50 text-red-600",
};

/** Auth form block inside the frame's white side: optional icon tile, big centred title, description, then the form. */
export function AuthCard({ title, sub, icon, tone = "brand", wide, children, className }: { title: ReactNode; sub?: ReactNode; icon?: ReactNode; tone?: Tone; wide?: boolean; children?: ReactNode; className?: string }) {
  return (
    <section className={cn("w-full", wide ? "max-w-[560px]" : "max-w-[440px]", className)}>
      <AuthBack />
      {icon && <span className={cn("mx-auto mb-6 flex size-14 items-center justify-center rounded-2xl border [&_svg]:size-6", TONES[tone])}>{icon}</span>}
      <div className="mb-8 text-center">
        <h1 className="font-display text-balance text-[clamp(1.85rem,1.4rem+1.2vw,2.5rem)] font-medium leading-[1.1] tracking-[-0.02em] text-navy-900">{title}</h1>
        {sub && <p className="mx-auto mt-3 max-w-[34ch] text-pretty text-[15px] leading-relaxed text-navy-600">{sub}</p>}
      </div>
      {children}
    </section>
  );
}

/** Sign up / verify wrapper. The "what you get" points now live in the frame's side panel, so this only passes through. */
export function WhatYouGet({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

/** Inline form message. */
export function FormAlert({ tone = "negative", children }: { tone?: "negative" | "warning" | "positive"; children: ReactNode }) {
  return (
    <div role={tone === "negative" ? "alert" : "status"} className={cn("rounded-xl border px-4 py-3 text-sm", tone === "negative" ? "border-red-200 bg-red-50 text-red-800" : tone === "warning" ? "border-amber-200 bg-amber-50 text-amber-900" : "border-green-200 bg-green-50 text-green-800")}>
      {children}
    </div>
  );
}

/** Label + control + error, consistent spacing. */
export function Field({ label, htmlFor, required, help, error, aside, children }: { label: ReactNode; htmlFor: string; required?: boolean; help?: ReactNode; error?: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <label htmlFor={htmlFor} className="text-[14px] font-medium text-navy-800">{label}{required && <span className="text-red-500"> *</span>}</label>
        {aside}
      </div>
      {children}
      {error ? <p id={`${htmlFor}-err`} role="alert" className="text-xs text-content-error">{error}</p> : help && <p className="text-xs text-content-subtle">{help}</p>}
    </div>
  );
}

export const authLink = "font-semibold text-brand-700 underline-offset-2 hover:underline";
