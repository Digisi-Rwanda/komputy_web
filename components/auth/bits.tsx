"use client";
import { useState, type ComponentProps } from "react";
import { Button } from "@/components/atoms/Button";
import { Field, Input } from "@/components/atoms/Form";
import { strength } from "@/lib/auth/api";
import { cn } from "@/lib/cn";

const BAR = ["bg-bad", "bg-bad", "bg-s2", "bg-blue", "bg-ok"];

/** Password field: SHOW toggle in the label row, optional local strength meter. */
export function PasswordField({ id, label = "Password", name = "password", meter, error, aside, ...p }: {
  id: string; label?: string; name?: string; meter?: boolean; error?: string; aside?: React.ReactNode;
} & Omit<ComponentProps<"input">, "type" | "id" | "name">) {
  const [show, setShow] = useState(false);
  const [pw, setPw] = useState("");
  const s = strength(pw);
  return (
    <Field label={label} htmlFor={id} error={error} aside={
      <span className="flex items-center gap-4">
        {aside}
        <button type="button" onClick={() => setShow((v) => !v)} aria-controls={id} aria-pressed={show} className="font-mono text-[0.72rem] uppercase text-blue hover:underline underline-offset-4">{show ? "Hide" : "Show"}</button>
      </span>
    }>
      <Input id={id} name={name} type={show ? "text" : "password"} value={pw} onChange={(e) => setPw(e.target.value)} aria-invalid={Boolean(error) || undefined} aria-describedby={error ? `${id}-error` : meter ? `${id}-meter` : undefined} {...p} />
      {meter && (
        <div id={`${id}-meter`} className={cn("mt-2 flex items-center gap-3", !pw && "invisible")} aria-live="polite">
          <span aria-hidden className="flex flex-1 gap-1">{[1, 2, 3, 4].map((i) => <span key={i} className={cn("h-[3px] flex-1 transition-colors", i <= s.score ? BAR[s.score] : "bg-line")} />)}</span>
          <span className="w-28 text-right font-mono text-[0.7rem] uppercase text-muted">{s.label}</span>
        </div>
      )}
    </Field>
  );
}

/** Full-width primary submit with a pending label. */
export function Submit({ pending, children, pendingText = "Working…", ...p }: { pending?: boolean; pendingText?: string } & ComponentProps<"button">) {
  return <Button type="submit" arrow={!pending} disabled={pending || p.disabled} aria-busy={pending || undefined} className="w-full" {...p}>{pending ? pendingText : children}</Button>;
}
