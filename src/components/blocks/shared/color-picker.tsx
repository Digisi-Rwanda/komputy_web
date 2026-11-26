"use client";

import { cn } from "@/lib/utils";
import { Check2 } from "@/components/icons/nucleo/check2";
import { Popover } from "@/components/ui/popover";
import { forwardRef, useEffect, useState, type ComponentProps } from "react";

export type ColorSwatch = { value: string; name?: string };

export const DEFAULT_SWATCHES: ColorSwatch[] = [
  { value: "#ef4444", name: "Red" },
  { value: "#f97316", name: "Orange" },
  { value: "#eab308", name: "Yellow" },
  { value: "#22c55e", name: "Green" },
  { value: "#14b8a6", name: "Teal" },
  { value: "#3b82f6", name: "Blue" },
  { value: "#8b5cf6", name: "Violet" },
  { value: "#ec4899", name: "Pink" },
  { value: "#737373", name: "Gray" },
  { value: "#171717", name: "Black" },
];

const HEX = /^#[0-9a-f]{6}$/i;
const RING = "shadow-[inset_0_0_0_1px_rgb(0_0_0/0.1)]";

export interface ColorSelectorProps {
  value: string | null;
  onValueChange: (value: string) => void;
  swatches?: ColorSwatch[];
  /** Show the native picker + hex field under the swatches. */
  custom?: boolean;
  className?: string;
}

/** The panel body: use inline, or via `ColorPicker` in a popover. */
export function ColorSelector({
  value,
  onValueChange,
  swatches = DEFAULT_SWATCHES,
  custom = true,
  className,
}: ColorSelectorProps) {
  const [draft, setDraft] = useState(value?.replace("#", "") ?? "");
  useEffect(() => setDraft(value?.replace("#", "") ?? ""), [value]);

  return (
    <div className={cn("flex w-[236px] flex-col gap-4", className)}>
      <div role="radiogroup" aria-label="Colors" className="grid grid-cols-5 gap-2.5">
        {swatches.map((s) => {
          const selected = value?.toLowerCase() === s.value.toLowerCase();
          return (
            <button
              key={s.value}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={s.name ?? s.value}
              title={s.name}
              onClick={() => onValueChange(s.value)}
              style={{ backgroundColor: s.value }}
              className={cn(
                "flex size-8 items-center justify-center rounded-full outline-none transition-shadow duration-150",
                RING,
                "hover:ring-4 hover:ring-border-subtle focus-visible:ring-2 focus-visible:ring-border-emphasis focus-visible:ring-offset-2 focus-visible:ring-offset-bg-default",
              )}
            >
              {selected && <Check2 className="size-3.5 text-white" aria-hidden />}
            </button>
          );
        })}
      </div>
      {custom && (
        <div className="flex h-9 items-center gap-2 rounded-lg border border-border-subtle bg-bg-default px-2 transition-colors focus-within:border-border-emphasis">
          <label className={cn("relative size-5 shrink-0 cursor-pointer overflow-hidden rounded-full", RING)} style={{ backgroundColor: value ?? "transparent" }}>
            <span className="sr-only">Pick a custom color</span>
            <input
              type="color"
              value={value && HEX.test(value) ? value : "#000000"}
              onChange={(e) => onValueChange(e.target.value)}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
          </label>
          <span className="text-sm text-content-muted">#</span>
          <input
            aria-label="Hex color"
            value={draft}
            maxLength={6}
            placeholder="000000"
            spellCheck={false}
            onChange={(e) => {
              const v = e.target.value.replace(/[^0-9a-f]/gi, "");
              setDraft(v);
              if (v.length === 6) onValueChange(`#${v.toLowerCase()}`);
            }}
            className="w-full min-w-0 border-none bg-transparent p-0 font-mono text-sm uppercase text-content-emphasis outline-none placeholder:text-content-muted focus:ring-0"
          />
        </div>
      )}
    </div>
  );
}

export interface ColorPickerProps
  extends Omit<ColorSelectorProps, "value" | "onValueChange" | "className">,
    Omit<ComponentProps<"button">, "value" | "defaultValue"> {
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  align?: "start" | "center" | "end";
}

/** Round swatch trigger that opens a `ColorSelector` popover. */
export const ColorPicker = forwardRef<HTMLButtonElement, ColorPickerProps>(
  (
    { value: valueProp, defaultValue = null, onValueChange, swatches, custom, align = "start", className, ...props },
    ref,
  ) => {
    const [open, setOpen] = useState(false);
    const [inner, setInner] = useState(defaultValue);
    const value = valueProp !== undefined ? valueProp : inner;
    const change = (v: string) => {
      if (valueProp === undefined) setInner(v);
      onValueChange?.(v);
    };

    return (
      <Popover
        openPopover={open}
        setOpenPopover={setOpen}
        align={align}
        popoverContentClassName="rounded-xl"
        content={
          <div className="p-3">
            <ColorSelector
              value={value}
              swatches={swatches}
              custom={custom}
              onValueChange={(v) => {
                change(v);
                // keep open while typing/dragging a custom color
                if (!custom || (swatches ?? DEFAULT_SWATCHES).some((s) => s.value === v)) setOpen(false);
              }}
            />
          </div>
        }
      >
        <button
          ref={ref}
          type="button"
          aria-label={`Color: ${value ?? "none"}`}
          style={{ backgroundColor: value ?? undefined }}
          className={cn(
            "size-7 shrink-0 rounded-full outline-none transition-shadow duration-150",
            RING,
            !value && "bg-[conic-gradient(from_0deg,#ef4444,#eab308,#22c55e,#3b82f6,#8b5cf6,#ef4444)]",
            "hover:ring-4 hover:ring-border-subtle data-[state=open]:ring-4 data-[state=open]:ring-border-subtle",
            "focus-visible:ring-2 focus-visible:ring-border-emphasis focus-visible:ring-offset-2 focus-visible:ring-offset-bg-default",
            className,
          )}
          {...props}
        />
      </Popover>
    );
  },
);
ColorPicker.displayName = "ColorPicker";
