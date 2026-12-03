import type { ReactNode } from "react";
import { CircleCheck } from "lucide-react";
import { KomputyLogo } from "@/components/komputy/shared/komputy-logo";

/** NA6 transactional email, previewed at real width (600px) inside a mail client frame. */
function Email({ subject, children, cta, note }: { subject: string; children: ReactNode; cta: string; note?: ReactNode }) {
  return (
    <figure className="border-border-subtle bg-bg-default flex w-full max-w-[600px] flex-col overflow-hidden rounded-xl border">
      <figcaption className="border-border-subtle bg-bg-muted text-content-subtle border-b px-4 py-2.5 text-xs"><span className="text-content-emphasis font-medium">Komputy</span> &lt;no-reply@komputy.com&gt;<span className="text-content-emphasis mt-0.5 block text-sm">{subject}</span></figcaption>
      <div className="bg-bg-muted p-6 sm:p-8">
        <div className="flex flex-col gap-5 rounded-xl border border-border-subtle bg-white p-6 text-content-default sm:p-8">
          <KomputyLogo />
          {children}
          <span className="bg-brand-600 inline-flex h-10 w-fit items-center rounded-lg px-5 text-sm font-medium text-white">{cta}</span>
          {note && <p className="text-sm text-content-subtle">{note}</p>}
          <hr className="border-border-subtle" />
          <p className="text-xs text-content-subtle">Komputy · You&apos;re receiving this because you&apos;re a member of Kivu Commercial Bank · <span className="underline">Notification settings</span></p>
        </div>
      </div>
    </figure>
  );
}
const H = ({ children }: { children: ReactNode }) => <h2 className="font-display text-2xl font-semibold tracking-tight text-content-emphasis">{children}</h2>;
const Label = ({ children }: { children: ReactNode }) => <p className="text-content-subtle text-xs font-medium uppercase tracking-wide">{children}</p>;

export function EmailTemplates() {
  return (
    <div className="flex flex-col gap-10">
      <p className="text-content-subtle text-sm">The emails Komputy sends you and your team, as they arrive.</p>
      <section className="flex flex-col gap-3"><Label>Welcome</Label>
        <Email subject="Welcome to Komputy, Aline" cta="Open Komputy" note="Your Expected Credit Loss trial includes 3 runs for 14 days.">
          <H>Your workspace is ready</H>
          <ol className="flex flex-col gap-2 text-base">{["Add your segments", "Upload PD, LGD and EAD data", "Compute and sign off"].map((s, i) => <li key={s} className="flex gap-3"><span className="text-brand-600 font-mono">{i + 1}</span>{s}</li>)}</ol>
        </Email></section>
      <section className="flex flex-col gap-3"><Label>Trial ending</Label>
        <Email subject="Your Lease Accounting trial ends in 4 days" cta="Request full access" note={<>Questions? <span className="text-brand-700 underline">Talk to M. Achieng</span></>}>
          <H>4 days left in your trial</H>
          <div className="rounded-lg border border-border-subtle p-4 font-mono text-sm">8 of 10 leases · 1 close period used</div>
          <p className="text-base">Your data stays available view only after the trial.</p>
        </Email></section>
      <section className="flex flex-col gap-3"><Label>Service activated</Label>
        <Email subject="Lease Accounting is now active" cta="Go to Lease Accounting">
          <span className="bg-brand-50 text-brand-600 inline-flex size-10 items-center justify-center rounded-full"><CircleCheck className="size-5" aria-hidden /></span>
          <H>Lease Accounting is now active</H>
          <table className="text-sm"><tbody>{[["Leases", "250"], ["Entities", "3"], ["Until", "15 Nov 2027"], ["Ref", "KCB-2026-LEASE"]].map(([k, v]) => <tr key={k} className="border-t border-border-subtle"><td className="py-2 pr-8 text-content-subtle">{k}</td><td className="font-mono">{v}</td></tr>)}</tbody></table>
        </Email></section>
    </div>
  );
}
