"use client";

import { cn } from "@/lib/utils";
import { motion } from "motion/react";
import type { ComponentType } from "react";

export type Feature = {
  icon: ComponentType<{ className?: string }>;
  name: string;
  description: string;
  learnMoreHref?: string;
};

/**
 * Tab-style feature card. The left rule fills over `duration` seconds while active
 * (FeatureSlides' autoplay progress); inactive cards dim to 50%.
 */
export function FeatureCard({
  feature: { icon: Icon, name, description, learnMoreHref },
  active,
  inView = true,
  duration = 5,
  colorClassName = "text-orange-600",
  onSelect,
}: {
  feature: Feature;
  active: boolean;
  inView?: boolean;
  /** Seconds for the progress rule to fill; 0 shows it full immediately. */
  duration?: number;
  colorClassName?: string;
  onSelect?: () => void;
}) {
  return (
    <div
      role="button"
      onClick={onSelect}
      className={cn(
        "relative flex flex-col pl-6 pr-2 text-left text-sm text-neutral-900 transition-opacity duration-500",
        !active && "opacity-50 hover:opacity-70",
      )}
    >
      <div className="absolute -left-px top-0 h-full w-px overflow-hidden bg-neutral-200">
        {inView && (
          <motion.div
            initial={{ y: "-100%" }}
            animate={{ y: active ? 0 : "-100%" }}
            transition={{ type: "tween", ease: "linear", duration: active ? duration : 0, delay: active ? 0 : 0.5 }}
            className={cn("size-full bg-current transition-opacity", colorClassName, !active && "opacity-0")}
          />
        )}
      </div>
      <Icon className="size-4" />
      <span className="mt-2 font-medium">{name}</span>
      <p className="mt-3.5 text-neutral-500">{description}</p>
      {learnMoreHref && (
        <a
          href={learnMoreHref}
          target={learnMoreHref.startsWith("https") ? "_blank" : undefined}
          className={cn(
            "mt-3.5 inline-flex items-center text-sm font-medium transition-opacity duration-500",
            active ? ["group", colorClassName] : "pointer-events-none text-neutral-500 opacity-50 hover:opacity-70",
          )}
        >
          Learn more
          <div className="group relative flex items-center">
            <svg className="absolute size-4 transition-all group-hover:translate-x-1 group-hover:opacity-0" fill="currentColor" height="16" viewBox="0 0 16 16" width="16" xmlns="http://www.w3.org/2000/svg">
              <path d="M6.22 3.22a.75.75 0 011.06 0l4.25 4.25a.75.75 0 010 1.06l-4.25 4.25a.75.75 0 01-1.06-1.06L9.94 8 6.22 4.28a.75.75 0 010-1.06z" fillRule="evenodd" />
            </svg>
            <svg className="absolute size-4 opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100" fill="currentColor" height="16" viewBox="0 0 16 16" width="16" xmlns="http://www.w3.org/2000/svg">
              <path d="M8.22 2.97a.75.75 0 011.06 0l4.25 4.25a.75.75 0 010 1.06l-4.25 4.25a.75.75 0 01-1.06-1.06l2.97-2.97H3.75a.75.75 0 010-1.5h7.44L8.22 4.03a.75.75 0 010-1.06z" fillRule="evenodd" />
            </svg>
          </div>
        </a>
      )}
    </div>
  );
}
