"use client";

import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/utils";
import { useEffect, useState, type CSSProperties } from "react";

function PlayIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" height="24" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg">
      <polygon points="6 3 20 12 6 21 6 3" />
    </svg>
  );
}

const STEPS = `hsl(0 0% 0% / 0) 0%, hsl(0 0% 0% / 0.013) 8.1%, hsl(0 0% 0% / 0.049) 15.5%, hsl(0 0% 0% / 0.104) 22.5%, hsl(0 0% 0% / 0.175) 29%, hsl(0 0% 0% / 0.259) 35.3%, hsl(0 0% 0% / 0.352) 41.2%, hsl(0 0% 0% / 0.45) 47.1%, hsl(0 0% 0% / 0.55) 52.9%, hsl(0 0% 0% / 0.648) 58.8%, hsl(0 0% 0% / 0.741) 64.7%, hsl(0 0% 0% / 0.825) 71%, hsl(0 0% 0% / 0.896) 77.5%, hsl(0 0% 0% / 0.951) 84.5%, hsl(0 0% 0% / 0.987) 91.9%, hsl(0 0% 0%) 100%`;
const ASPECT = "1920/1080";

/** Floating "Play demo" pill that opens the product video in a modal. */
export function PlayDemoButton({ label, src }: { label: string; src: string }) {
  const [open, setOpen] = useState(false);
  const [wide, setWide] = useState(false);

  useEffect(() => {
    const check = () => setWide(window.matchMedia(`(min-aspect-ratio: ${ASPECT})`).matches);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  return (
    <>
      {open && (
        <Modal
          showModal={open}
          setShowModal={setOpen}
          desktopOnly
          title={label}
          className="animate-scale-in-fade group size-fit max-w-none border-black/10 [--from-scale:0.9]"
        >
          <div style={{ aspectRatio: ASPECT }} className={cn("relative w-[min(calc(100vw-2rem),1280px)]", wide && "h-[min(calc(100vh-2rem),720px)] w-auto")}>
            <div className="animate-fade-in absolute inset-0 overflow-hidden sm:rounded-2xl">
              <video src={src} autoPlay playsInline controls crossOrigin="anonymous" className="size-full bg-white" />
            </div>
          </div>
          <div className="absolute inset-x-0 top-0 flex items-center justify-end gap-2 p-4 pb-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <div className="absolute inset-0 bg-[linear-gradient(0deg,var(--steps))] opacity-60" style={{ "--steps": STEPS } as CSSProperties} />
            <button
              type="button"
              aria-label="Close"
              onClick={() => setOpen(false)}
              className="relative flex size-10 items-center justify-center rounded-md transition-colors duration-100 hover:bg-white/10 hover:backdrop-blur-sm active:bg-white/15"
            >
              <svg className="size-5 text-white transition-colors duration-75" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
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
