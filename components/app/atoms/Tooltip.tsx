"use client";
import * as T from "@radix-ui/react-tooltip";
import { Floating } from "./Frame";

/** Sharp tooltip with a soft offset shade. Children must be a focusable element (or a span with tabIndex). */
export function Tooltip({ content, children, side = "bottom" }: { content: React.ReactNode; children: React.ReactNode; side?: "top" | "bottom" | "left" | "right" }) {
  if (!content) return children;
  return (
    <T.Provider delayDuration={200}>
      <T.Root>
        <T.Trigger asChild>{children}</T.Trigger>
        <T.Portal>
          <T.Content side={side} sideOffset={6} className="z-[70] motion-safe:animate-pop-in">
            <Floating className="max-w-64 px-2.5 py-1.5 font-ui text-xs text-ink">{content}</Floating>
          </T.Content>
        </T.Portal>
      </T.Root>
    </T.Provider>
  );
}
