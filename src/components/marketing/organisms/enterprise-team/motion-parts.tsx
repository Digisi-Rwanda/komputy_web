"use client";

import {
  motion,
  useInView,
  useReducedMotion,
  type TargetAndTransition,
  type Transition,
} from "motion/react";
import { createContext, useContext, useRef, type CSSProperties, type ReactNode } from "react";

const InViewContext = createContext(false);

/** Illustration root: children `Reveal`s play once it is 40% in view (dub.co's useInView({ once, amount: 0.4 })). */
export function RevealRoot({
  className,
  children,
  ...rest
}: {
  className?: string;
  children: ReactNode;
  "aria-hidden"?: boolean | "true";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  return (
    <div ref={ref} className={className} {...rest}>
      <InViewContext.Provider value={inView}>{children}</InViewContext.Provider>
    </div>
  );
}

type RevealProps = {
  initial: TargetAndTransition;
  animate: TargetAndTransition;
  transition: Transition;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
};

export function Reveal({
  initial,
  animate,
  transition,
  className,
  style,
  children,
}: RevealProps) {
  const inView = useContext(InViewContext);
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? false : initial}
      animate={inView ? animate : {}}
      transition={transition}
      className={className}
      style={style}
    >
      {children}
    </motion.div>
  );
}
