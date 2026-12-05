"use client";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";
import { Floating } from "../atoms/Frame";

// shortcut: one module-level queue, no dedupe or actions; switch to a library if toasts need buttons or promises.
type T = { id: number; text: string };
let list: T[] = [];
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
const EMPTY: T[] = [];

/** toast("Connects to the API in the next step") */
export function toast(text: string, ms = 3200) {
  const id = Date.now() + Math.random();
  list = [...list, { id, text }];
  emit();
  setTimeout(() => ((list = list.filter((t) => t.id !== id)), emit()), ms);
}

/** Mount once (the app shell does). */
export function Toaster({ className }: { className?: string }) {
  const items = useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => list, () => EMPTY);
  return (
    <div role="status" aria-live="polite" className={cn("pointer-events-none fixed right-6 bottom-6 z-[80] grid gap-2", className)}>
      {items.map((t) => (
        <div key={t.id} className="motion-safe:animate-pop-in">
          <Floating className="flex items-center gap-2.5 px-3.5 py-2.5 font-ui text-sm text-ink">
            <span aria-hidden className="size-2 bg-blue" />
            {t.text}
          </Floating>
        </div>
      ))}
    </div>
  );
}
