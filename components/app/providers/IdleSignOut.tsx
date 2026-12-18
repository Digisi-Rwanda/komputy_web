"use client";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/app/atoms/Button";
import { Modal } from "@/components/app/molecules/Overlays";
import { api, keepSession } from "@/lib/api/client";
import { PING_MS, secondsLeft } from "@/lib/auth/idle";
import { useSession } from "@/lib/auth/session";

const KEY = "komputy-last-active"; // shared by every tab, so working in one keeps the others open
const EVENTS = ["pointerdown", "pointermove", "keydown", "wheel", "touchstart"] as const;

/** Signs the person out after 30 minutes without input when the workspace asks for it (Security, idle sign-out). */
export function IdleSignOut() {
  const on = !!useSession().data?.idleSignout;
  const [left, setLeft] = useState<number | null>(null);
  const stay = useRef(() => {});

  useEffect(() => {
    if (!on) return;
    let last = Date.now(), pinged = last, warned = false, over = false;
    const read = () => {
      try { last = Math.max(last, Math.min(Number(localStorage.getItem(KEY)) || 0, Date.now())); } catch { /* storage blocked: this tab alone */ }
      return last;
    };
    const mark = () => {
      last = Date.now();
      try { localStorage.setItem(KEY, String(last)); } catch { /* as above */ }
    };
    const tick = () => {
      if (over) return;
      const s = secondsLeft(read(), Date.now());
      warned = s !== null;
      setLeft(s);
      if (s !== 0) return;
      over = true;
      const next = encodeURIComponent(window.location.pathname + window.location.search);
      void api.post("/api/auth/sign-out", { reason: "idle" }, { noRefresh: true }).catch(() => {}).finally(() => window.location.replace(`/sign-in?idle=1&next=${next}`));
    };
    const here = () => {
      const now = Date.now();
      if (over) return;
      if (secondsLeft(read(), now) === 0) return tick(); // back after the time ran out (the laptop slept): too late to count
      mark();
      tick();
      if (now - pinged > PING_MS) { pinged = now; void keepSession(); }
    };
    // Once the warning is up it waits for an answer: closing it on a mouse move would put the click on whatever is behind it.
    const active = () => { if (!warned && Date.now() - last > 1000) here(); };
    stay.current = here;
    mark();
    EVENTS.forEach((e) => window.addEventListener(e, active, { passive: true, capture: true }));
    const t = setInterval(tick, 1000);
    return () => {
      clearInterval(t);
      EVENTS.forEach((e) => window.removeEventListener(e, active, { capture: true }));
      setLeft(null);
    };
  }, [on]);

  return (
    <Modal open={left != null} onOpenChange={(o) => !o && stay.current()} title="Are you still there?"
      description={`You'll be signed out in ${left ?? 0} second${left === 1 ? "" : "s"}, because nothing has happened here for a while. Anything you haven't saved will be lost.`} width={400}>
      <div className="mt-5 flex justify-end"><Button variant="primary" onClick={() => stay.current()}>Stay signed in</Button></div>
    </Modal>
  );
}
