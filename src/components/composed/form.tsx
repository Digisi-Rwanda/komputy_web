"use client";

import { cn } from "@/lib/utils";
import { InputHTMLAttributes, ReactNode, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";

export function Form({
  title,
  description,
  inputAttrs,
  helpText,
  buttonText = "Save changes",
  disabledTooltip,
  handleSubmit,
}: {
  title: string;
  description: string;
  inputAttrs: InputHTMLAttributes<HTMLInputElement>;
  helpText?: string | ReactNode;
  buttonText?: string;
  disabledTooltip?: string | ReactNode;
  handleSubmit: (data: Record<string, unknown>) => Promise<unknown>;
}) {
  const [value, setValue] = useState(inputAttrs.defaultValue);
  const [saving, setSaving] = useState(false);
  const saveDisabled = useMemo(() => {
    return saving || !value || value === inputAttrs.defaultValue;
  }, [saving, value, inputAttrs.defaultValue]);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
          await handleSubmit({ [inputAttrs.name as string]: value });
        } finally {
          setSaving(false);
        }
      }}
      className="rounded-xl border border-border-subtle bg-bg-default"
    >
      <div className="relative flex flex-col space-y-6 p-6">
        <div className="flex flex-col space-y-1">
          <h2 className="text-base font-semibold text-content-emphasis">{title}</h2>
          <p className="text-sm text-content-subtle">{description}</p>
        </div>
        {typeof inputAttrs.defaultValue === "string" ? (
          <input
            {...inputAttrs}
            type={inputAttrs.type || "text"}
            required
            disabled={!!disabledTooltip}
            aria-label={inputAttrs["aria-label"] ?? title}
            onChange={(e) => setValue(e.target.value)}
            className={cn(
              "w-full max-w-md rounded-lg border border-border-default bg-bg-default text-content-emphasis placeholder-content-muted focus:border-border-emphasis focus:outline-none focus:ring-border-emphasis sm:text-sm",
              {
                "cursor-not-allowed bg-bg-subtle text-content-muted":
                  disabledTooltip,
              },
            )}
          />
        ) : (
          <div className="h-[2.35rem] w-full max-w-md animate-pulse rounded-md bg-bg-emphasis" />
        )}
      </div>

      <div className="flex flex-col items-start justify-between gap-4 rounded-b-xl border-t border-border-subtle bg-bg-muted px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0 sm:py-3">
        <div className="text-sm text-content-subtle [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-content-default">
          {helpText}
        </div>
        <div className="w-fit shrink-0">
          <Button
            text={buttonText}
            loading={saving}
            disabled={saveDisabled}
            disabledTooltip={disabledTooltip}
          />
        </div>
      </div>
    </form>
  );
}
