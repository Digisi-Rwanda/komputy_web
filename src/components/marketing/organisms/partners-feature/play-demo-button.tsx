"use client";

import { Modal } from "@/components/ui/modal";
import { KomputyLogo } from "@/components/komputy/shared/komputy-logo";
import { useState } from "react";

/** "Play demo" pill: same placement and modal as the shared video button, but shows a poster until the tour is recorded. */
export function PlayDemoButton({ label, title, caption }: { label: string; title: string; caption: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {open && (
        <Modal
          showModal={open}
          setShowModal={setOpen}
          desktopOnly
          title={title}
          className="animate-scale-in-fade size-fit max-w-none border-black/10 [--from-scale:0.9]"
        >
          <div style={{ aspectRatio: "1920/1080" }} className="relative w-[min(calc(100vw-2rem),1280px)] max-h-[calc(100vh-2rem)]">
            <div className="animate-fade-in absolute inset-0 flex flex-col items-center justify-center gap-4 overflow-hidden bg-neutral-50 text-center sm:rounded-2xl">
              <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_40%,#fff,transparent)]" />
              <div className="relative flex size-16 items-center justify-center rounded-full border border-neutral-200 bg-white shadow-lg">
                <PlayIcon className="size-6 translate-x-0.5 text-neutral-900" />
              </div>
              <KomputyLogo className="relative" />
              <p className="font-display relative text-2xl font-medium text-neutral-900">{title}</p>
              <p className="relative max-w-sm text-pretty text-sm text-neutral-500">{caption}</p>
            </div>
          </div>
        </Modal>
      )}
      <button className="group absolute inset-y-0 left-1/2 w-full max-w-[800px] -translate-x-1/2" onClick={() => setOpen(true)}>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 sm:bottom-[unset] sm:left-0 sm:top-8 sm:translate-x-0 sm:translate-y-0">
          <div className="flex w-fit items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 py-2 shadow-lg transition-all duration-300 group-hover:scale-105 group-hover:shadow-xl group-active:scale-95">
            <PlayIcon className="size-3.5 shrink-0 text-gray-900" />
            <span className="whitespace-nowrap text-sm font-medium text-gray-900">{label}</span>
          </div>
        </div>
      </button>
    </>
  );
}

function PlayIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <polygon points="6 3 20 12 6 21 6 3" />
    </svg>
  );
}
