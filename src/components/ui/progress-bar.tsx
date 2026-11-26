"use client";

import { cn } from "@/lib/utils";
import { motion } from "motion/react";

export function ProgressBar({
  value = 0,
  max = 100,
  className,
}: {
  value?: number;
  max?: number;
  className?: string;
}) {
  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      className={cn(
        "h-3 w-full overflow-hidden rounded-full bg-bg-emphasis",
        className,
      )}
    >
      <motion.div
        initial={{ width: 0 }}
        animate={{
          width: value && max ? (value / max) * 100 + "%" : "0%",
        }}
        transition={{ duration: 0.5, type: "spring", delay: 0.2 }}
        className={`${
          value && max && value > max ? "bg-red-500" : "bg-blue-500"
        } h-full`}
      />
    </div>
  );
}
