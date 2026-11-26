import Link from "next/link";
import { BookOpen, FileSpreadsheet, LifeBuoy, ShieldCheck, Sparkles } from "lucide-react";
import { CopyButton } from "@/components/ui/copy-button";
import { PageShell } from "@/components/komputy/shared/page-shell";
import { SECURITY_EMAIL } from "@/data/security";

const SUPPORT_EMAIL = "support@komputy.com";
const LINKS = [
  { icon: FileSpreadsheet, title: "Data templates", body: "The columns each upload needs, with CSV templates for PD, LGD, EAD and lease imports.", href: "/services/ecl#inputs" },
  { icon: BookOpen, title: "How a run works", body: "Upload, validate, compute, review and sign off: what happens at each step.", href: "/services/ecl" },
  { icon: Sparkles, title: "What's new", body: "Every release, with the changes to the engine and the screens.", href: "/updates" },
  { icon: ShieldCheck, title: "Security and your data", body: "Isolation, encryption, support access and where your data is stored.", href: "/security" },
];

export function HelpContent() {
  return (
    <PageShell title="Help" description="Guides for your team, and a person to talk to when you need one.">
      <section className="border-border-subtle bg-bg-default flex flex-col gap-4 rounded-xl border p-5 sm:flex-row sm:items-center">
        <span className="bg-brand-50 text-brand-600 inline-flex size-10 shrink-0 items-center justify-center rounded-lg"><LifeBuoy className="size-5" aria-hidden /></span>
        <div className="flex-1">
          <h2 className="text-content-emphasis text-base font-semibold">Contact support</h2>
          <p className="text-content-subtle text-sm">Email us with your workspace name and, if it&apos;s about a run or a lease, its code. We reply within one business day.</p>
        </div>
        <p className="border-border-subtle bg-bg-muted text-content-emphasis flex items-center gap-1 rounded-lg border py-1 pl-3 pr-1 font-mono text-sm"><span className="select-all">{SUPPORT_EMAIL}</span><CopyButton value={SUPPORT_EMAIL} successMessage="Support email copied" /></p>
      </section>
      <ul className="grid gap-4 sm:grid-cols-2">
        {LINKS.map(({ icon: Icon, title, body, href }) => (
          <li key={title}>
            <Link href={href} className="border-border-subtle bg-bg-default hover:border-border-default focus-visible:ring-border-emphasis flex h-full gap-4 rounded-xl border p-5 outline-none transition-colors focus-visible:ring-2">
              <Icon className="text-content-subtle size-5 shrink-0" aria-hidden />
              <span className="flex flex-col gap-1"><span className="text-content-emphasis text-sm font-medium">{title}</span><span className="text-content-subtle text-sm">{body}</span></span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-content-subtle text-xs">Found a security issue? Write to <span className="select-all font-mono">{SECURITY_EMAIL}</span>.</p>
    </PageShell>
  );
}
