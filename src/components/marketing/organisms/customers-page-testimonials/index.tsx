"use client";

import {
  GridColumn,
  GridSection,
} from "@/components/marketing/atoms/grid-section";
import { MarketingButton } from "@/components/marketing/atoms/marketing-button";
import { DotPager } from "@/components/marketing/molecules/customer-story-dot-pager";
import { Monogram, Wordmark, initialsOf } from "@/components/marketing/molecules/institution-mark";
import {
  customersTestimonialsContent,
  type ShowcaseTestimonial,
} from "@/content/pages/customers";
import { cn } from "@/lib/utils";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
  type Variants,
} from "motion/react";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from "react";

const ease = [0.215, 0.61, 0.355, 1] as const;
const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } },
  exit: { transition: { staggerChildren: 0.03 } },
};
const item: Variants = {
  hidden: { opacity: 0, y: 14, filter: "blur(6px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.5, ease },
  },
  exit: {
    opacity: 0,
    y: -10,
    filter: "blur(4px)",
    transition: { duration: 0.2, ease: "easeIn" },
  },
};
const markMask = "linear-gradient(to bottom, black 30%, transparent 94%)";
const lightSpring = { stiffness: 220, damping: 40, mass: 0.9 };

type Light = { x: MotionValue<number>; y: MotionValue<number> };
type CardRef = RefObject<HTMLDivElement | null>;

/** Offset of `el` inside the card, kept fresh on resize. */
function useOffsetIn(cardRef: CardRef, center: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const off = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const measure = () => {
      const el = ref.current;
      if (!el) return;
      const a = el.getBoundingClientRect();
      const c = card.getBoundingClientRect();
      off.current = {
        x: a.left - c.left + (center ? a.width / 2 : 0),
        y: a.top - c.top + (center ? a.height / 2 : 0),
      };
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(card);
    return () => ro.disconnect();
  }, [cardRef, center]);
  return { ref, off };
}

/** Active tab's 1px ring, lit by a radial highlight at the pointer position. */
function Ring({ cardRef, light }: { cardRef: CardRef; light: Light }) {
  const { ref, off } = useOffsetIn(cardRef, false);
  const x = useTransform(light.x, (v) => v - off.current.x);
  const y = useTransform(light.y, (v) => v - off.current.y);
  const bg = useMotionTemplate`radial-gradient(140px circle at ${x}px ${y}px, rgba(255,255,255,0.35), rgba(255,255,255,0.06) 75%)`;
  return (
    <motion.div
      ref={ref}
      aria-hidden
      className="absolute inset-0 rounded-xl p-px"
      style={{
        backgroundImage: bg,
        WebkitMask:
          "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
        WebkitMaskComposite: "xor",
        maskComposite: "exclude",
      }}
    />
  );
}

function Glow({ t, x }: { t: ShowcaseTestimonial; x: MotionValue<number> }) {
  const [a, r] = t.glow.spread;
  const n = 2 * Math.max(-a, r) + 384;
  const g = `linear-gradient(90deg, transparent 0px, ${t.glow.left} ${n / 2 + a}px, ${t.glow.center} ${n / 2}px, ${t.glow.right} ${n / 2 + r}px, transparent ${n}px)`;
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute bottom-[-19px] left-0 z-0 opacity-80 blur-2xl"
      style={{ x, width: 119, height: 60, marginLeft: -59.5 }}
    >
      <AnimatePresence initial={false}>
        <motion.div
          key={t.company}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <div
            className="absolute left-1/2 -translate-x-1/2"
            style={{ top: 33, width: n, height: 64, backgroundImage: g }}
          />
          <div
            className="absolute inset-0 rounded-2xl"
            style={{
              backgroundImage: g,
              backgroundSize: `${n}px 100%`,
              backgroundPosition: `${-(n - 119) / 2}px 0`,
              backgroundRepeat: "no-repeat",
            }}
          />
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}

function GlassMark({
  t,
  cardRef,
  light,
}: {
  t: ShowcaseTestimonial;
  cardRef: CardRef;
  light: Light;
}) {
  const id = useId();
  const { ref, off } = useOffsetIn(cardRef, true);
  const lightRef = useRef<SVGFEDistantLightElement>(null);
  useEffect(() => {
    const aim = () => {
      const { x, y } = off.current;
      const deg = (180 * Math.atan2(light.y.get() - y, light.x.get() - x)) / Math.PI;
      lightRef.current?.setAttribute("azimuth", deg.toFixed(1));
    };
    aim();
    const a = light.x.on("change", aim);
    const b = light.y.on("change", aim);
    return () => {
      a();
      b();
    };
  }, [light, off]);
  return (
    <div
      ref={ref}
      aria-hidden
      className={cn(
        "pointer-events-none absolute h-[240px] sm:h-[320px] lg:h-[385px]",
        t.markClassName,
      )}
      style={{ aspectRatio: "1 / 1" }}
    >
      <div
        className="absolute inset-0"
        style={{ maskImage: markMask, WebkitMaskImage: markMask }}
      >
        <svg
          className="size-full overflow-visible"
          viewBox="0 0 385 385"
          fill="none"
        >
          <defs>
            <filter
              id={`${id}-glass`}
              x="-25%"
              y="-25%"
              width="150%"
              height="150%"
              colorInterpolationFilters="sRGB"
            >
              <feFlood floodColor="#ffffff" floodOpacity="0.02" result="tint" />
              <feComposite
                in="tint"
                in2="SourceAlpha"
                operator="in"
                result="base"
              />
              <feGaussianBlur
                in="SourceAlpha"
                stdDeviation="3"
                result="relief"
              />
              <feSpecularLighting
                in="relief"
                surfaceScale="12"
                specularConstant="0.24"
                specularExponent="42"
                lightingColor="#ffffff"
                result="specular"
              >
                <feDistantLight ref={lightRef} azimuth="-75" elevation="30" />
              </feSpecularLighting>
              <feComposite
                in="specular"
                in2="SourceAlpha"
                operator="in"
                result="edgeLight"
              />
              <feMerge>
                <feMergeNode in="base" />
                <feMergeNode in="edgeLight" />
              </feMerge>
            </filter>
          </defs>
          {/* Placeholder institution monogram (no real logos). */}
          <text
            x="50%"
            y="54%"
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="220"
            fontWeight="700"
            fill="#fff"
            filter={`url(#${id}-glass)`}
          >
            {initialsOf(t.company)}
          </text>
        </svg>
      </div>
    </div>
  );
}

/** Dark testimonial showcase: wordmark tabs, glow that follows the active tab, auto-advance. */
export function CustomersPageTestimonials({
  content = customersTestimonialsContent,
}: {
  content?: typeof customersTestimonialsContent;
}) {
  const list = content.testimonials;
  const interval = content.autoAdvanceInterval;
  const sectionRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [compact, setCompact] = useState(false);
  const [paused, setPaused] = useState(false);
  const [panning, setPanning] = useState(false);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const reduced = useReducedMotion();
  const shown = useInView(sectionRef, { once: true, amount: 0.2 });
  const visible = useInView(cardRef, { amount: 0.3 });
  const t = list[active];

  // Pointer-tracked light (card coords) for the glass mark and the active tab ring.
  const pointerX = useMotionValue(760);
  const pointerY = useMotionValue(-60);
  const lightX = useSpring(pointerX, lightSpring);
  const lightY = useSpring(pointerY, lightSpring);
  const light = useMemo(() => ({ x: lightX, y: lightY }), [lightX, lightY]);
  useLayoutEffect(() => {
    const r = cardRef.current?.getBoundingClientRect();
    pointerX.set(r ? 0.8 * r.width : 760);
    pointerY.set(-60);
    light.x.jump(pointerX.get());
    light.y.jump(pointerY.get());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (reduced || !visible) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = cardRef.current?.getBoundingClientRect();
      if (!r) return;
      pointerX.set(e.clientX - r.left);
      pointerY.set(e.clientY - r.top);
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [reduced, visible, pointerX, pointerY]);

  // Glow follows the active tab (or the wordmark in compact mode).
  const glowTarget = useMotionValue(0);
  const glowX = useSpring(glowTarget, { stiffness: 380, damping: 42 });
  const placeGlow = useCallback(
    (jump: boolean) => {
      const el = compact ? wordmarkRef.current : tabRefs.current[active];
      const card = cardRef.current;
      if (!el || !card) return;
      const a = el.getBoundingClientRect();
      const c = card.getBoundingClientRect();
      const v = a.left - c.left + a.width / 2;
      if (jump) {
        glowTarget.jump(v);
        glowX.jump(v);
      } else glowTarget.set(v);
    },
    [active, compact, glowTarget, glowX],
  );
  const placed = useRef(false);
  useLayoutEffect(() => {
    placeGlow(!placed.current);
    placed.current = true;
  }, [placeGlow]);
  useLayoutEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const update = () => {
      setCompact(card.clientWidth < 780);
      placeGlow(true);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(card);
    return () => ro.disconnect();
  }, [placeGlow]);

  useEffect(() => {
    if (!compact) return;
    const end = () => setPanning(false);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    return () => {
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
    };
  }, [compact]);

  const autoplay = !paused && !panning && !reduced;
  useEffect(() => {
    if (compact || !autoplay || hover || focus || !visible) return;
    const id = setInterval(() => setActive((i) => (i + 1) % list.length), interval);
    return () => clearInterval(id);
  }, [compact, autoplay, hover, focus, visible, interval, list.length]);

  const select = (i: number) => {
    setPaused(true);
    setActive(i);
  };

  return (
    <GridSection className="border-y">
      <GridColumn className="border-x p-4 sm:p-5">
        <div ref={sectionRef}>
          <motion.div
            className="flex flex-col justify-between gap-4 pb-8 pt-14 sm:pb-10 sm:pt-20 md:flex-row md:items-end"
            initial={reduced ? false : { opacity: 0, y: 16 }}
            animate={shown ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, ease }}
          >
            <h2 className="max-w-[480px] text-pretty font-display text-3xl font-medium tracking-[-0.02em] text-neutral-900">
              {content.title}
            </h2>
            <MarketingButton
              variant="secondary"
              className="mx-[unset] rounded-lg"
              href={content.viewAll.href}
            >
              {content.viewAll.label}
            </MarketingButton>
          </motion.div>
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 24 }}
            animate={shown ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1, ease }}
          >
            <div
              ref={cardRef}
              className="relative flex min-h-[560px] flex-col overflow-hidden rounded-xl bg-neutral-900 shadow-[0_0_0_1px_rgba(0,0,0,0.06)] md:h-[540px] md:min-h-0"
              onPointerEnter={(e) =>
                e.pointerType !== "touch" && setHover(true)
              }
              onPointerLeave={() => setHover(false)}
              onFocusCapture={() => setFocus(true)}
              onBlurCapture={(e) =>
                !e.currentTarget.contains(e.relatedTarget as Node) &&
                setFocus(false)
              }
            >
              <Glow t={t} x={glowX} />
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <AnimatePresence initial={false}>
                  <motion.div
                    key={t.company}
                    className="absolute inset-0"
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    transition={{ duration: 0.6, ease }}
                  >
                    <GlassMark t={t} cardRef={cardRef} light={light} />
                  </motion.div>
                </AnimatePresence>
              </div>
              <motion.div
                aria-live="polite"
                className={cn(
                  "relative z-10 flex-1 p-6",
                  !compact && "pb-16 sm:pr-10",
                )}
                style={compact ? { touchAction: "pan-y" } : undefined}
                onPanStart={compact ? () => setPanning(true) : undefined}
                onPanEnd={
                  compact
                    ? (_, info) => {
                        setPanning(false);
                        const { x, y } = info.offset;
                        if (Math.abs(x) < 48 || Math.abs(x) < Math.abs(y))
                          return;
                        select((active + (x < 0 ? 1 : -1) + list.length) % list.length);
                      }
                    : undefined
                }
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={t.company}
                    variants={stagger}
                    initial="hidden"
                    animate="show"
                    exit="exit"
                    className="flex max-w-[612px] flex-col items-start gap-8"
                  >
                    <motion.div
                      variants={item}
                      className="relative size-16 sm:size-20"
                    >
                      <Monogram
                        name={t.name}
                        className="size-full rounded-lg bg-white/10 text-xl text-white sm:text-2xl"
                      />
                      <div className="pointer-events-none absolute inset-0 rounded-lg shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)]" />
                    </motion.div>
                    <motion.p
                      variants={item}
                      className="font-rowan text-[22px] font-light leading-[1.4] tracking-[-0.02em] text-white [text-indent:-0.45em] sm:text-[26px]"
                    >
                      “{t.quote}”
                    </motion.p>
                    <motion.div
                      variants={item}
                      className="flex flex-col items-start gap-4"
                    >
                      <div className="flex items-center gap-1.5 text-sm font-medium text-white">
                        <span>{t.name}</span>
                        <span className="opacity-70">{t.role}</span>
                      </div>
                      {t.story && (
                        <a
                          href={t.story}
                          className="group flex items-center gap-1 text-sm font-medium text-white"
                        >
                          Read story
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="lucide lucide-chevron-right size-3 opacity-30 transition-transform duration-200 group-hover:translate-x-0.5"
                          >
                            <path d="m9 18 6-6-6-6" />
                          </svg>
                        </a>
                      )}
                    </motion.div>
                  </motion.div>
                </AnimatePresence>
              </motion.div>
              {compact ? (
                <div className="relative z-10 flex items-center justify-between gap-4 p-4 pl-6">
                  <div
                    ref={wordmarkRef}
                    className="flex min-w-24 items-center justify-start"
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={t.company}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <Wordmark name={t.company} className="text-sm text-white" markClassName="bg-white text-neutral-900" />
                      </motion.div>
                    </AnimatePresence>
                  </div>
                  <DotPager
                    count={list.length}
                    activeIndex={active}
                    paused={paused}
                    autoplayRunning={autoplay}
                    interval={interval}
                    shouldReduceMotion={reduced}
                    tablistLabel="Customer testimonials"
                    getTabLabel={(i) => `Show ${list[i].company} testimonial`}
                    onSelect={select}
                    onAutoAdvance={setActive}
                    onTogglePause={() => setPaused((p) => !p)}
                  />
                </div>
              ) : (
                <div className="relative z-10 p-3">
                  <div
                    role="tablist"
                    aria-label="Customer testimonials"
                    className="flex"
                    onKeyDown={(e) => {
                      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight")
                        return;
                      e.preventDefault();
                      const n =
                        (active +
                          (e.key === "ArrowRight" ? 1 : -1) +
                          list.length) %
                        list.length;
                      select(n);
                      tabRefs.current[n]?.focus();
                    }}
                  >
                    {list.map((s, i) => {
                      const on = i === active;
                      return (
                        <button
                          key={s.company}
                          ref={(el) => {
                            tabRefs.current[i] = el;
                          }}
                          type="button"
                          role="tab"
                          aria-selected={on}
                          tabIndex={on ? 0 : -1}
                          onClick={() => select(i)}
                          className="group relative flex h-[52px] flex-1 items-center justify-center rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                        >
                          <div
                            aria-hidden
                            className={cn(
                              "absolute inset-0 rounded-xl transition-[opacity,transform] duration-200 ease-out",
                              on ? "scale-100 opacity-100" : "scale-95 opacity-0",
                            )}
                          >
                            <div className="absolute inset-0 rounded-xl bg-white/10" />
                            <Ring cardRef={cardRef} light={light} />
                          </div>
                          <span
                            className={cn(
                              "relative text-white transition-opacity duration-300",
                              on
                                ? "opacity-100"
                                : "opacity-60 group-hover:opacity-80",
                            )}
                          >
                            <Wordmark name={s.company} className="text-sm" markClassName="bg-white text-neutral-900" />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </GridColumn>
    </GridSection>
  );
}
