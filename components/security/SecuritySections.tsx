import Link from "next/link";
import { Download } from "lucide-react";
import { Section, SectionHead, RegMark } from "@/components/atoms/Section";
import { Eyebrow } from "@/components/atoms/Eyebrow";
import { Hl } from "@/components/atoms/Hl";
import { ArrowLink, ButtonLink } from "@/components/atoms/Button";
import { IconBox } from "@/components/atoms/IconBox";
import { SecurityArt } from "@/components/molecules/SecurityArt";
import { RiseLines } from "@/components/motion/RiseLines";
import { RiseOnView } from "@/components/motion/RiseOnView";
import { ScrubWords } from "@/components/motion/ScrubWords";
import { Reveal } from "@/components/motion/Reveal";
import { CopyEmail } from "./CopyEmail";
import { securityHero, principles, controls, aiPoints, compliance, disclosureEmail } from "@/lib/content/security";
import { subprocessors, subprocessorNotice } from "@/lib/content/subprocessors";
import { cn } from "@/lib/cn";

const Marks = () => (
  <>
    <RegMark className="-top-1.5 -left-1.5" />
    <RegMark className="-top-1.5 -right-1.5" />
    <RegMark className="-bottom-1.5 -left-1.5" />
    <RegMark className="-right-1.5 -bottom-1.5" />
  </>
);

export function SecurityHero() {
  return (
    <Section marks={false} label="Security and trust" inner="pt-16 pb-20 lg:pt-24 lg:pb-28">
      <div className="grid gap-14 lg:grid-cols-12 lg:items-center lg:gap-10">
        <div className="lg:col-span-6">
          <Eyebrow hollow>Security &amp; trust</Eyebrow>
          <RiseLines className="mt-6 font-display text-display">
            Your numbers never leave your <Hl>workspace.</Hl>
          </RiseLines>
          <Reveal delay={0.6}>
            <p className="mt-8 max-w-[44ch] text-lead text-ink-2">
              Isolation, encryption and a complete audit log, by design. Everything your IT and compliance teams need to say yes.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
              <a
                href={securityHero.pdf}
                download
                className="inline-flex h-12 items-center justify-center gap-2.5 whitespace-nowrap border border-ink px-4 sm:px-6 font-mono text-tag uppercase transition-colors hover:bg-ink hover:text-white"
              >
                Download security overview (PDF) <Download className="size-4" strokeWidth={1.75} aria-hidden />
              </a>
              <ArrowLink href="/contact?topic=security" className="whitespace-nowrap">Talk to our security team</ArrowLink>
            </div>
            <p className="mt-8 font-mono text-[0.72rem] uppercase text-muted">{securityHero.reviewed}</p>
          </Reveal>
        </div>
        <Reveal className="relative flex items-center justify-center border border-line-blue bg-wash/40 p-8 sm:p-12 lg:col-span-6">
          <Marks />
          <SecurityArt className="w-full max-w-[520px]" />
        </Reveal>
      </div>
    </Section>
  );
}

export function Principles() {
  return (
    <Section tone="navy" label="Principles">
      <Eyebrow className="text-blue-soft">Principles</Eyebrow>
      <RiseOnView className="mt-6 font-display text-h2 text-blue-soft">
        Secure by design, <span className="text-white">not by promise.</span>
      </RiseOnView>
      <Reveal as="ol" stagger={0.1} className="mt-14 border-t border-white/20">
        {principles.map((p, i) => (
          <li key={p.title} className="grid gap-3 border-b border-white/20 py-8 md:grid-cols-12 md:items-baseline md:gap-8">
            <span className="font-display text-[2.4rem] leading-none tracking-[-0.04em] text-blue-soft md:col-span-1">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="font-display text-h3 md:col-span-4">{p.title}</h3>
            <p className="max-w-[52ch] text-white/75 md:col-span-7">{p.text}</p>
          </li>
        ))}
      </Reveal>
    </Section>
  );
}

export function Controls() {
  return (
    <Section label="Controls">
      <SectionHead
        title={
          <ScrubWords className="font-display text-h2">
            The controls, <Hl>in detail.</Hl>
          </ScrubWords>
        }
        intro="The technical facts behind the principles. Ask us for the full questionnaire answers."
      />
      <Reveal stagger={0.08} className="mt-16 grid border-t border-l border-line sm:grid-cols-2 lg:grid-cols-3">
        {controls.map((c) => (
          <div key={c.title} className="flex flex-col border-r border-b border-line p-8 lg:p-10">
            <div className="flex items-center gap-4">
              <IconBox icon={c.icon} />
              <h3 className="font-display text-h3">{c.title}</h3>
            </div>
            <ul className="mt-8 flex-1 space-y-2 font-mono text-[0.8rem] uppercase text-ink-2">
              {c.facts.map((f) => <li key={f}>{f}</li>)}
            </ul>
            <span className="mt-8 self-start bg-wash px-2 py-1 font-mono text-[0.7rem] uppercase text-blue">{c.tag}</span>
          </div>
        ))}
      </Reveal>
    </Section>
  );
}

export function AiContracts() {
  return (
    <Section label="AI and your contracts">
      <div className="grid gap-14 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <Eyebrow>AI contract extraction</Eyebrow>
          <RiseOnView className="mt-6 font-display text-h2">
            AI only when you <Hl>switch it on.</Hl>
          </RiseOnView>
          <Reveal as="ul" stagger={0.08} className="mt-10 border-t border-line">
            {aiPoints.map((a) => (
              <li key={a.title} className="flex gap-4 border-b border-line py-5">
                <span aria-hidden className="mt-1.5 size-2.5 shrink-0 bg-blue" />
                <div>
                  <h3 className="font-display text-[1.1rem] tracking-[-0.03em]">{a.title}</h3>
                  <p className="mt-1 text-ink-2">{a.text}</p>
                </div>
              </li>
            ))}
          </Reveal>
        </div>
        {/* Static illustration of the owner-only toggle and extracted terms (not live UI). */}
        <Reveal className="relative self-start border border-line-blue lg:col-span-6" aria-hidden>
          <Marks />
          <div className="flex items-center justify-between gap-4 border-b border-line-blue bg-wash px-6 py-5">
            <span className="font-display text-[1.05rem] tracking-[-0.03em]">AI contract extraction</span>
            <span className="flex items-center gap-3 font-mono text-[0.7rem] uppercase text-muted">
              <span className="relative h-6 w-11 border border-line bg-white"><span className="absolute top-0.5 left-0.5 size-[18px] bg-mark" /></span>
              Owner only
            </span>
          </div>
          <div className="grid sm:grid-cols-2">
            <div className="border-b border-line-blue p-6 sm:border-r sm:border-b-0">
              <p className="font-mono text-[0.68rem] uppercase text-ink-2">Lease agreement · Unit 5B</p>
              <div className="mt-6 space-y-3">
                <div className="h-2 w-4/5 bg-line" />
                <div className="h-2 w-full bg-line" />
                <div className="h-2 w-3/5 bg-line" />
                <p className="bg-wash p-3 text-[0.85rem] text-blue">The Lessee shall pay a monthly rent of RWF 4,500,000 …</p>
                <div className="h-2 w-full bg-line" />
                <div className="h-2 w-2/3 bg-line" />
              </div>
              <p className="mt-6 font-mono text-[0.68rem] uppercase text-muted">Page 4 / 12</p>
            </div>
            <div className="p-6">
              <p className="font-display text-[1rem] tracking-[-0.03em]">Extracted terms</p>
              <dl className="mt-4 divide-y divide-line text-[0.8rem]">
                {[["Lessor", "Kigali Heights Ltd", "p.1"], ["Commencement", "01/07/2026", "p.2"], ["Monthly rent", "RWF 4,500,000", "p.4"]].map(([k, v, p]) => (
                  <div key={k} className="grid grid-cols-[1fr_1.3fr_auto] items-center gap-2 py-3">
                    <dt className="text-muted">{k}</dt>
                    <dd>{v}</dd>
                    <dd className="flex items-center gap-2 font-mono text-[0.68rem] text-ink-2">{p}<span className="size-2 bg-ok" /></dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}

export function DataResidency() {
  return (
    <Section label="Data residency and subprocessors">
      <SectionHead
        title={
          <ScrubWords className="font-display text-h2">
            Where your data <Hl>lives.</Hl>
          </ScrubWords>
        }
        intro={`The providers that process data on our behalf, what they do and where. ${subprocessorNotice}`}
      />
      <Reveal className="mt-14 overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse border border-line text-left">
          <thead className="bg-gutter font-mono text-tag uppercase text-ink-2">
            <tr>{["Provider", "Purpose", "Data", "Region"].map((h) => <th key={h} scope="col" className="border-b border-line px-5 py-4 font-normal">{h}</th>)}</tr>
          </thead>
          <tbody>
            {subprocessors.map((s) => (
              <tr key={s.provider} className="border-b border-line">
                <th scope="row" className="px-5 py-4 font-normal">
                  {s.provider}
                  {s.optional && <span className="ml-2 font-mono text-[0.68rem] uppercase text-muted">(optional)</span>}
                </th>
                <td className="px-5 py-4 text-ink-2">{s.purpose}</td>
                <td className="px-5 py-4 text-ink-2">{s.data}</td>
                <td className="px-5 py-4"><span className="bg-wash px-2 py-1 font-mono text-[0.75rem] text-blue">{s.region}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Reveal>
      <p className="mt-4 font-mono text-[0.72rem] uppercase text-muted">
        Anthropic only when AI extraction is switched on. In-region hosting available on Enterprise. {/* TODO confirm */}
      </p>
    </Section>
  );
}

export function ComplianceDisclosure() {
  return (
    <Section label="Compliance and disclosure" inner="py-0">
      <div className="grid lg:grid-cols-12">
        <div className="py-[90px] lg:col-span-7 lg:py-[110px] lg:pr-12">
          <RiseOnView className="font-display text-h2">Compliance status</RiseOnView>
          <Reveal as="ul" stagger={0.08} className="mt-10 border-t border-line">
            {compliance.map((c) => (
              <li key={c.name} className="grid gap-2 border-b border-line py-5 sm:grid-cols-12 sm:items-center sm:gap-6">
                <h3 className="font-display text-[1.05rem] tracking-[-0.03em] sm:col-span-5">{c.name}</h3>
                <p className="text-ink-2 sm:col-span-4">{c.text}</p>
                <div className="flex flex-col gap-1 sm:col-span-3">
                  <span className="inline-flex items-center gap-2 font-mono text-[0.72rem] uppercase">
                    <span aria-hidden className={cn("size-2", c.status === "done" ? "bg-ok" : "border-[1.5px] border-blue")} />
                    {c.status === "done" ? "In place" : "In progress"}
                  </span>
                  {c.href && <ArrowLink href={c.href} className="text-[0.7rem]">Read the DPA</ArrowLink>}
                </div>
              </li>
            ))}
          </Reveal>
        </div>
        <div className="-mx-5 border-t border-line-blue bg-wash px-5 py-[90px] sm:-mx-10 sm:px-10 lg:col-span-5 lg:mx-0 lg:-mr-16 lg:border-t-0 lg:border-l lg:px-12 lg:py-[110px]">
          <Eyebrow>Responsible disclosure</Eyebrow>
          <RiseOnView className="mt-6 font-display text-h2">Found a vulnerability?</RiseOnView>
          <p className="mt-6 max-w-[40ch] text-ink-2">
            Tell us privately. We reply within two business days and credit researchers who report responsibly. {/* TODO confirm SLA */}
          </p>
          <div className="mt-8"><CopyEmail email={disclosureEmail} /></div>
        </div>
      </div>
    </Section>
  );
}

export function SecurityCta() {
  return (
    <Section tone="blue" label="Talk to security" inner="py-[90px] lg:py-[110px]">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6">
          <Eyebrow className="text-white">Security</Eyebrow>
          <RiseOnView className="mt-6 max-w-[16ch] font-display text-h2 text-white">Questions from your IT team?</RiseOnView>
        </div>
        <div className="lg:col-span-6 lg:border-l lg:border-white/30 lg:pl-10">
          <p className="max-w-[40ch] text-lead text-white/85">Send us your security questionnaire. We answer within five business days.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/contact?topic=security" variant="light" arrow>Talk to our security team</ButtonLink>
            <a href={securityHero.pdf} download className="inline-flex h-12 items-center justify-center border border-white/80 px-6 font-mono text-tag uppercase text-white transition-colors hover:bg-white hover:text-ink">
              Download overview (PDF)
            </a>
          </div>
          <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 font-mono text-tag uppercase">
            <Link href="/legal/dpa" className="text-white underline underline-offset-4 hover:text-white/75">Data Processing Agreement</Link>
            <Link href="/legal/privacy" className="text-white underline underline-offset-4 hover:text-white/75">Privacy policy</Link>
          </p>
        </div>
      </div>
    </Section>
  );
}
