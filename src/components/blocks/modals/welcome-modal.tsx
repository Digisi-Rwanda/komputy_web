"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ModalHero } from "@/components/blocks/shared/modal-hero";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState, type ReactNode } from "react";
import { ModalShell, useModalOpen, type ModalOpenProps } from "./modal-shell";

export type WelcomeStep = {
  title: ReactNode;
  description: ReactNode;
  /** Replaces the default hero for this step. */
  media?: ReactNode;
};

export interface WelcomeContentProps {
  steps: WelcomeStep[];
  /** Mark shown in the default hero. */
  icon?: ReactNode;
  finishText?: string;
  onFinish: () => void;
  onSkip?: () => void;
}

export function WelcomeContent({ steps, icon, finishText = "Get started", onFinish, onSkip }: WelcomeContentProps) {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const reduce = useReducedMotion();
  const last = step === steps.length - 1;
  const current = steps[step];
  const go = (n: number) => {
    setDir(n > step ? 1 : -1);
    setStep(n);
  };

  return (
    <div className="flex flex-col">
      {current.media ?? <ModalHero icon={icon} />}
      <div className="overflow-hidden px-6 pb-2 pt-4 sm:px-8">
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.div
            key={step}
            custom={dir}
            initial={reduce ? false : { opacity: 0, x: dir * 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? undefined : { opacity: 0, x: dir * -16 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="min-h-[96px] text-center"
            aria-live="polite"
          >
            <h3 className="text-lg font-semibold text-content-emphasis">{current.title}</h3>
            <p className="mt-2 text-pretty text-sm text-content-subtle">{current.description}</p>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="flex justify-center gap-1.5 py-3" role="tablist" aria-label="Steps">
        {steps.map((_, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            aria-selected={i === step}
            aria-label={`Step ${i + 1} of ${steps.length}`}
            onClick={() => go(i)}
            className={cn(
              "h-1.5 rounded-full outline-none transition-all duration-200 focus-visible:ring-2 focus-visible:ring-border-emphasis",
              i === step ? "w-5 bg-content-emphasis" : "w-1.5 bg-bg-emphasis hover:bg-content-muted",
            )}
          />
        ))}
      </div>
      <div className="flex items-center gap-2 px-6 pb-6 pt-3 sm:px-8">
        {step > 0 ? (
          <Button variant="secondary" className="h-9" text="Back" onClick={() => go(step - 1)} />
        ) : onSkip ? (
          <Button variant="secondary" className="h-9" text="Skip" onClick={onSkip} />
        ) : null}
        <Button className="h-9" text={last ? finishText : "Next"} onClick={() => (last ? onFinish() : go(step + 1))} />
      </div>
    </div>
  );
}

export type WelcomeModalProps = ModalOpenProps & WelcomeContentProps;

/** Multi-step onboarding dialog with a gradient hero. */
export function WelcomeModal({ open, defaultOpen, onOpenChange, onFinish, onSkip, ...props }: WelcomeModalProps) {
  const [isOpen, setOpen] = useModalOpen({ open, defaultOpen, onOpenChange });
  return (
    <ModalShell open={isOpen} onOpenChange={setOpen} className="overflow-hidden">
      <WelcomeContent
        {...props}
        onFinish={() => {
          onFinish();
          setOpen(false);
        }}
        onSkip={() => {
          onSkip?.();
          setOpen(false);
        }}
      />
    </ModalShell>
  );
}
