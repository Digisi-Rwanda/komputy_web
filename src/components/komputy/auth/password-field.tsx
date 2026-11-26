"use client";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { strength } from "@/lib/password";
import { cn } from "@/lib/utils";

const BAR = ["bg-red-500", "bg-red-500", "bg-amber-500", "bg-brand-500", "bg-green-500"];

/** Password input (show/hide from ui/input) with an optional strength meter. */
export function PasswordField({ id, name = "password", meter, invalid, autoComplete = "current-password", autoFocus }: { id: string; name?: string; meter?: boolean; invalid?: boolean; autoComplete?: string; autoFocus?: boolean }) {
  const [pw, setPw] = useState("");
  const s = strength(pw);
  return (
    <div className="flex flex-col gap-2">
      <Input id={id} name={name} type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete={autoComplete} autoFocus={autoFocus} aria-invalid={invalid || undefined} aria-describedby={invalid ? `${id}-err` : undefined} className={cn(invalid && "border-red-500 focus:border-red-500 focus:ring-red-500/20")} />
      {meter && pw && (
        <div className="flex items-center gap-2" aria-live="polite">
          <span aria-hidden className="flex flex-1 gap-1">{[1, 2, 3, 4].map((i) => <span key={i} className={cn("h-1 flex-1 rounded-full", i <= s.score ? BAR[s.score] : "bg-bg-emphasis")} />)}</span>
          <span className="text-xs text-content-subtle">{s.checks.notBreached ? s.label : "Found in known breaches"}</span>
        </div>
      )}
    </div>
  );
}
