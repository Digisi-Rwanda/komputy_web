"use client";

import { Monogram } from "@/components/marketing/molecules/institution-mark";
import type { StoryPerson } from "@/content/pages/customer-stories";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const spring = { type: "spring", stiffness: 550, damping: 45 } as const;

function Avatar({ p }: { p: StoryPerson }) {
  return (
    <>
      <Monogram name={p.name} className="size-5 rounded-full bg-neutral-200 text-[0.5rem] text-neutral-700" />
      <div className="absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,0.1)]" />
    </>
  );
}

/** "Insights from" people: stacked list on mobile; avatar row with a sliding hover/focus card on sm+. */
export function StoryFeaturedPeople({ people }: { people: StoryPerson[] }) {
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(
    null,
  );
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useLayoutEffect(() => {
    if (active === null || !cardRef.current) return;
    const r = cardRef.current.getBoundingClientRect();
    setSize({ width: r.width + 2, height: r.height + 2 });
  }, [active]);

  useEffect(() => {
    if (active === null) return;
    const close = () => setActive(null);
    window.addEventListener("scroll", close, { passive: true });
    return () => window.removeEventListener("scroll", close);
  }, [active]);

  const person = active !== null ? people[active] : null;
  const anchor = (() => {
    const el = active !== null ? refs.current[active] : null;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top - 8 };
  })();

  return (
    <>
      <div className="flex flex-col gap-4 sm:hidden">
        {people.map((p) => (
          <div key={p.name} className="flex items-center gap-3">
            <div className="relative size-5 shrink-0 rounded-full">
              <Avatar p={p} />
            </div>
            <div className="flex min-w-0 flex-wrap items-baseline gap-x-2">
              <p className="text-xs font-semibold text-neutral-900">{p.name}</p>
              <p className="text-xs text-neutral-500">{p.role}</p>
            </div>
          </div>
        ))}
      </div>
      <div
        className="relative hidden items-center gap-2 sm:flex"
        onMouseLeave={() => setActive(null)}
        onBlur={(e) =>
          !e.currentTarget.contains(e.relatedTarget as Node) && setActive(null)
        }
      >
        {people.map((p, i) => (
          <div
            key={p.name}
            ref={(el) => {
              refs.current[i] = el;
            }}
            tabIndex={0}
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            className="relative size-5 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 focus-visible:ring-offset-2"
          >
            <Avatar p={p} />
          </div>
        ))}
        {mounted &&
          createPortal(
            <AnimatePresence>
              {person && anchor && (
                <motion.div
                  className="pointer-events-none fixed z-50"
                  initial={{ left: anchor.x, top: anchor.y }}
                  animate={{ left: anchor.x, top: anchor.y }}
                  transition={{ left: spring, top: spring }}
                  style={{ x: "-50%", y: "-100%" }}
                >
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      ...(size && { width: size.width, height: size.height }),
                    }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{
                      default: { duration: 0.15 },
                      width: spring,
                      height: spring,
                    }}
                    className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-md"
                  >
                    <div
                      ref={cardRef}
                      className="flex w-max items-center gap-3 p-2 pr-5"
                    >
                      <Monogram name={person.name} className="size-10 rounded-full bg-neutral-100 text-xs text-neutral-700" />
                      <div className="flex flex-col">
                        <p className="whitespace-nowrap text-sm font-medium text-neutral-900">
                          {person.name}
                        </p>
                        <p className="whitespace-nowrap text-sm text-neutral-500">
                          {person.role}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>,
            document.body,
          )}
      </div>
    </>
  );
}
