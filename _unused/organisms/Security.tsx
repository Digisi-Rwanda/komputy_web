import { Section, SectionHead, RegMark } from "@/components/atoms/Section";
import { Hl } from "@/components/atoms/Hl";
import { ArrowLink } from "@/components/atoms/Button";
import { IconBox } from "@/components/atoms/IconBox";
import { SecurityArt } from "@/components/molecules/SecurityArt";
import { ScrubWords } from "@/components/motion/ScrubWords";
import { Reveal } from "@/components/motion/Reveal";
import { security } from "@/lib/content";

export function Security() {
  return (
    <Section id="security" label="Security">
      <SectionHead
        title={
          <ScrubWords className="font-display text-h2">
            Safe enough to send to your <Hl>IT team.</Hl>
          </ScrubWords>
        }
        intro="Your data stays isolated, encrypted and logged. Read the full details before you sign anything."
      />
      <div className="mt-16 grid gap-4 lg:grid-cols-12">
        <Reveal className="relative flex items-center justify-center border border-line p-6 lg:col-span-5">
          <RegMark className="-top-1.5 -left-1.5" />
          <RegMark className="-top-1.5 -right-1.5" />
          <RegMark className="-bottom-1.5 -left-1.5" />
          <RegMark className="-right-1.5 -bottom-1.5" />
          <SecurityArt className="w-full max-w-[420px]" />
        </Reveal>
        <Reveal stagger={0.1} className="grid border border-line-blue bg-wash sm:grid-cols-3 lg:col-span-7">
          {security.map((s, i) => (
            <div key={s.title} className={`flex flex-col items-center px-6 py-10 text-center ${i ? "border-t border-line-blue sm:border-t-0 sm:border-l" : ""}`}>
              <IconBox icon={s.icon} size="lg" className="bg-paper" />
              <h3 className="mt-6 font-display text-[1.6rem] tracking-[-0.04em]">{s.title}</h3>
              <p className="mt-3 max-w-[20ch] font-mono text-[0.75rem] leading-relaxed uppercase text-ink-2">{s.text}</p>
            </div>
          ))}
        </Reveal>
      </div>
      <ArrowLink href="/security" className="mt-10">Read about security</ArrowLink>
    </Section>
  );
}
