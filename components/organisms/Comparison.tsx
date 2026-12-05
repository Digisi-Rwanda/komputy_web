"use client";
import { useRef } from "react";
import { Check, X } from "lucide-react";
import { Section, SectionHead } from "@/components/atoms/Section";
import { Hl } from "@/components/atoms/Hl";
import { LogoMark } from "@/components/atoms/Logo";
import { ScrubWords } from "@/components/motion/ScrubWords";
import { comparison } from "@/lib/content";
import { gsap, useGSAP, REDUCED } from "@/lib/gsap";

export function Comparison() {
  const ref = useRef<HTMLTableElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`not ${REDUCED}`, () => {
        gsap.from("[data-tick]", {
          scale: 0,
          autoAlpha: 0,
          duration: 0.45,
          ease: "back.out(2)",
          stagger: 0.12,
          scrollTrigger: { trigger: ref.current, start: "top 75%", once: true },
        });
      });
    },
    { scope: ref },
  );
  return (
    <Section label="Comparison">
      <SectionHead
        title={
          <ScrubWords className="font-display text-h2">
            Spreadsheets got you here. They won’t get you <Hl>through audit.</Hl>
          </ScrubWords>
        }
        intro="What changes when your provisions and leases move into one controlled workspace."
      />
      <div className="mt-16 overflow-hidden border border-line-blue">
        <table ref={ref} className="w-full border-collapse text-left">
          <caption className="sr-only">Spreadsheets compared with Komputy</caption>
          <thead>
            <tr className="font-mono text-tag uppercase">
              <th scope="col" className="px-4 py-4 font-normal sm:px-6">Capability</th>
              <th scope="col" className="hidden w-[24%] border-l border-line-blue px-4 py-4 text-center font-normal sm:table-cell">Spreadsheets</th>
              <th scope="col" className="w-[30%] border-l border-line-blue bg-wash px-4 py-4 font-normal sm:w-[24%]">
                <span className="flex items-center justify-center gap-2.5">
                  <LogoMark className="h-4 text-blue" /> Komputy
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {comparison.map((row) => (
              <tr key={row} className="border-t border-line-blue">
                <th scope="row" className="px-4 py-4 text-[0.98rem] font-normal sm:px-6">
                  {row}
                  <span className="sr-only">, spreadsheets: no, Komputy: yes</span>
                </th>
                <td className="hidden border-l border-line-blue text-center sm:table-cell">
                  <span className="inline-flex size-6 items-center justify-center border border-bad text-bad" aria-hidden>
                    <X className="size-3.5" strokeWidth={2} />
                  </span>
                </td>
                <td className="border-l border-line-blue bg-wash text-center">
                  <span data-tick className="inline-flex size-6 items-center justify-center bg-blue text-white" aria-hidden>
                    <Check className="size-4" strokeWidth={2.5} />
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}
