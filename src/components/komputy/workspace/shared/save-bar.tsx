"use client";

import { Button } from "@/components/ui/button";

/** Sticky "unsaved changes" bar shown while a settings form is dirty. */
export function SaveBar({ changes, onDiscard, onSave }: { changes: number; onDiscard: () => void; onSave: () => void }) {
  if (!changes) return null;
  return (
    <div role="region" aria-label="Unsaved changes" className="sticky bottom-4 z-20 mx-auto flex w-full max-w-xl animate-fade-in items-center gap-3 rounded-xl border border-border-subtle bg-bg-default py-2 pl-4 pr-2 shadow-lg">
      <span className="text-content-default flex-1 text-sm">{changes} unsaved change{changes > 1 ? "s" : ""}</span>
      <Button variant="secondary" className="h-8 w-fit" text="Discard" onClick={onDiscard} />
      <Button className="h-8 w-fit" text="Save changes" onClick={onSave} />
    </div>
  );
}
