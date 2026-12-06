"use client";
import { useState } from "react";
import { Eyebrow } from "@/components/atoms/Eyebrow";
import { Field, Input, Segmented } from "@/components/atoms/Form";
import { Hl } from "@/components/atoms/Hl";
import { Section, SectionHead } from "@/components/atoms/Section";
import { RiseOnView } from "@/components/motion/RiseOnView";
import { calc } from "@/lib/content/pricing";

const n = (v: number) => Math.round(v).toLocaleString("en-US");
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo));

/** Rough value estimate. hours = people × days × hours/day × closes × reduction. */
export function Calculator() {
  const [people, setPeople] = useState(6);
  const [days, setDays] = useState(8);
  const [closes, setCloses] = useState<"4" | "12">("4");
  const hours = people * days * calc.hoursPerDay * Number(closes) * calc.reduction;
  const after = days * (1 - calc.reduction);

  return (
    <Section label="Value calculator">
      <Eyebrow>Calculator</Eyebrow>
      <SectionHead
        className="mt-5"
        title={<RiseOnView className="font-display text-h2">What does quarter-end <Hl>really cost you?</Hl></RiseOnView>}
        intro="A rough estimate of the time your team spends today, and what Komputy gives back."
      />
      <div className="mt-16 grid border border-line-blue lg:grid-cols-12">
        <div className="flex flex-col gap-9 border-line-blue p-6 sm:p-10 max-lg:border-b lg:col-span-5 lg:border-r">
          <Field label="People involved at quarter-end" htmlFor="calc-people" help="1 to 50">
            <Input id="calc-people" type="number" inputMode="numeric" min={1} max={50} value={people} onChange={(e) => setPeople(clamp(e.target.valueAsNumber, 1, 50))} className="max-w-[160px] font-mono" />
          </Field>
          <Field label="Days spent per close" htmlFor="calc-days" aside={<span className="bg-blue px-2 py-0.5 font-mono text-[0.72rem] uppercase text-on-brand tabular-nums">{days} days</span>}>
            <input id="calc-days" type="range" min={1} max={20} value={days} onChange={(e) => setDays(Number(e.target.value))} className="mt-4 h-11 w-full cursor-pointer accent-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue" />
            <span className="flex justify-between font-mono text-[0.72rem] text-muted"><span>1</span><span>20</span></span>
          </Field>
          <div className="flex flex-col gap-3">
            <span id="calc-closes" className="font-mono text-tag uppercase text-ink">Closes per year</span>
            <div aria-labelledby="calc-closes">
              <Segmented name="closes" value={closes} onChange={setCloses} options={[{ value: "4", label: "4 · Quarterly" }, { value: "12", label: "12 · Monthly" }]} />
            </div>
          </div>
        </div>
        <div aria-live="polite" className="flex flex-col bg-wash p-6 sm:p-10 lg:col-span-7">
          <p className="font-mono text-tag uppercase text-ink">Estimated time given back</p>
          <p className="mt-5 font-display text-[clamp(3rem,7vw,5.6rem)] leading-[0.95] tracking-[-0.05em]">
            <span className="tabular-nums">{n(hours)}</span> hours <span className="block text-ink-2">per year</span>
          </p>
          <div className="mt-10 grid border-t border-line-blue sm:grid-cols-2">
            <div className="py-6 sm:pr-6">
              <p className="font-mono text-[1.6rem] tabular-nums">{days} → {after.toLocaleString("en-US", { maximumFractionDigits: 1 })} days</p>
              <p className="mt-1 font-mono text-tag uppercase text-ink-2">Per close</p>
            </div>
            <div className="border-line-blue py-6 max-sm:border-t sm:border-l sm:pl-6">
              <p className="font-mono text-[1.6rem] tabular-nums text-coral-ink">≈ ${n(hours * calc.costPerHour)}</p>
              <p className="mt-1 font-mono text-tag uppercase text-ink-2">Cost of manual work, per year</p>
            </div>
          </div>
          <p className="mt-auto pt-6 font-mono text-[0.72rem] leading-relaxed uppercase text-muted">
            Assumes {calc.reduction * 100}% less manual work, {calc.hoursPerDay}-hour days, ${calc.costPerHour}/hour staff cost. Your results will vary.
          </p>
        </div>
      </div>
    </Section>
  );
}
