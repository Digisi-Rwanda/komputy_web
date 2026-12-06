"use client";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/atoms/Button";
import { cookieCategories, type CookieCategory } from "@/lib/content/legal";

const KEY = "kp_cookie_prefs";
type Prefs = Record<CookieCategory, boolean>;
const defaults: Prefs = { necessary: true, preferences: false, analytics: false };

/** "Manage preferences" button + native <dialog> (focus trap, Escape and focus return come from showModal). */
export function CookiePrefs() {
  const ref = useRef<HTMLDialogElement>(null);
  const [prefs, setPrefs] = useState<Prefs>(defaults);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    try {
      const s = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from storage after mount
      if (s) setPrefs({ ...defaults, ...JSON.parse(s), necessary: true });
    } catch {}
  }, []);
  return (
    <>
      <Button variant="outline" onClick={() => { setSaved(false); ref.current?.showModal(); }}>Manage preferences</Button>
      <dialog
        ref={ref}
        aria-labelledby="cookie-title"
        className="m-auto w-[min(32rem,calc(100vw-2.5rem))] border border-ink bg-paper p-0 text-ink backdrop:bg-navy/60"
        onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 id="cookie-title" className="font-display text-h3">Cookie preferences</h2>
          <button type="button" onClick={() => ref.current?.close()} aria-label="Close" className="inline-flex size-11 items-center justify-center hover:text-blue focus-visible:outline-2 focus-visible:outline-blue">
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <ul>
          {cookieCategories.map((c) => (
            <li key={c.id} className="flex items-start justify-between gap-6 border-b border-line px-6 py-5">
              <div>
                <p id={`ck-${c.id}`} className="font-medium">{c.label}</p>
                <p className="mt-1 text-[0.9rem] text-ink-2">{c.text}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={prefs[c.id]}
                aria-labelledby={`ck-${c.id}`}
                disabled={c.locked}
                onClick={() => setPrefs((p) => ({ ...p, [c.id]: !p[c.id] }))}
                className="relative mt-1 inline-flex h-6 w-11 shrink-0 items-center border border-ink/40 bg-paper transition-colors aria-checked:border-blue aria-checked:bg-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue disabled:opacity-50"
              >
                <span aria-hidden className={`absolute size-4 transition-transform motion-reduce:transition-none ${prefs[c.id] ? "translate-x-6 bg-paper" : "translate-x-1 bg-ink/50"}`} />
              </button>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center justify-end gap-3 px-6 py-5">
          <p role="status" className="mr-auto text-[0.85rem] text-muted">{saved ? "Saved." : ""}</p>
          <Button
            onClick={() => {
              localStorage.setItem(KEY, JSON.stringify(prefs));
              setSaved(true);
              ref.current?.close();
            }}
          >
            Save choices
          </Button>
        </div>
      </dialog>
    </>
  );
}
