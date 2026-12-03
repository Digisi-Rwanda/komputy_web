"use client";

import { cn } from "@/lib/utils";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import { Dispatch, ReactNode, SetStateAction, useMemo } from "react";
import { Tooltip } from "@/components/ui/tooltip";

export function Switch({
  fn,
  id,
  trackDimensions,
  thumbDimensions,
  thumbTranslate,
  thumbIcon,
  checked = true,
  loading = false,
  disabled = false,
  disabledTooltip,
  className,
  "aria-label": ariaLabel,
}: {
  className?: string;
  "aria-label"?: string;
  fn?: Dispatch<SetStateAction<boolean>> | ((checked: boolean) => void);
  id?: string;
  trackDimensions?: string;
  thumbDimensions?: string;
  thumbTranslate?: string;
  thumbIcon?: ReactNode;
  checked?: boolean;
  loading?: boolean;
  disabled?: boolean;
  disabledTooltip?: string | ReactNode;
}) {
  const switchDisabled = useMemo(() => {
    return disabledTooltip ? true : disabled || loading;
  }, [disabledTooltip, disabled, loading]);

  const switchRoot = (
    <SwitchPrimitive.Root
      checked={loading ? false : checked}
      name="switch"
      id={id}
      aria-label={ariaLabel}
      {...(fn && { onCheckedChange: fn })}
      disabled={switchDisabled}
      className={cn(
        "radix-state-checked:bg-bg-inverted radix-state-unchecked:bg-mint-200 relative inline-flex h-4 w-8 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out motion-reduce:transition-none",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-default",
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-60",
        trackDimensions,
        className,
      )}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          `radix-state-checked:${thumbTranslate}`,
          "radix-state-unchecked:translate-x-0",
          `pointer-events-none h-3 w-3 translate-x-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out`,
          thumbDimensions,
          thumbTranslate,
        )}
      >
        {thumbIcon}
      </SwitchPrimitive.Thumb>
    </SwitchPrimitive.Root>
  );

  if (disabledTooltip) {
    return (
      <Tooltip content={disabledTooltip}>
        <div className="inline-block leading-none">{switchRoot}</div>
      </Tooltip>
    );
  }

  return switchRoot;
}
