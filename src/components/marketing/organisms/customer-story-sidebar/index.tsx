import { Monogram } from "@/components/marketing/molecules/institution-mark";
import { KomputyLogo } from "@/components/komputy/shared/komputy-logo";
import type { CustomerStory } from "@/content/pages/customer-stories";
import { cn } from "@/lib/utils";

const services = {
  ecl: { name: "Expected Credit Loss", label: "IFRS 9 ECL", href: "/services/ecl", className: "bg-blue-400 text-blue-900" },
  leases: { name: "Lease Accounting", label: "IFRS 16 Leases", href: "/services/leases", className: "bg-emerald-400 text-emerald-900" },
};
const dot = (
  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="none" viewBox="0 0 32 32" className="size-2.5">
    <circle cx="16" cy="16" r="9" fill="currentColor" />
  </svg>
);

function Field({ label, wide, children }: { label: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <div className={cn("flex flex-col gap-2", wide ? "w-full" : "w-[calc(50%-12px)] lg:w-full")}>
      <p className="text-sm font-semibold text-neutral-800">{label}</p>
      {children}
    </div>
  );
}

/** Sticky company facts card: about, country, industry, team size, plan, services used, signup CTA. */
export function CustomerStorySidebar({ story }: { story: CustomerStory }) {
  const s = story.sidebar;
  return (
    <aside className="group w-full rounded-xl bg-neutral-50 p-6 lg:sticky lg:top-16 lg:w-[340px] lg:shrink-0">
      <Monogram name={story.company} className="size-9 rounded-lg text-xs" />
      <div className="mt-6 flex flex-wrap gap-6">
        <Field label="About" wide>
          <p className="text-sm text-neutral-500">{s.about}</p>
        </Field>
        <Field label="Country">
          <p className="text-sm text-neutral-500">{s.country}</p>
        </Field>
        <Field label="Industry">
          <p className="text-sm text-neutral-500">{s.industry}</p>
        </Field>
        <Field label="Team size">
          <p className="text-sm text-neutral-500">{s.teamSize}</p>
        </Field>
        <Field label="Komputy plan">
          <a className="w-fit text-sm text-neutral-500 hover:text-neutral-800" href={s.plan.href}>
            {s.plan.label}
          </a>
        </Field>
        <Field label="Services used" wide>
          <div className="relative flex w-full min-w-0 flex-col items-start gap-1">
            {s.services.map((id) => {
              const sv = services[id];
              return (
                <a
                  key={id}
                  href={sv.href}
                  className="flex min-w-0 max-w-full items-center gap-2 overflow-hidden whitespace-nowrap rounded-lg p-1 text-xs font-medium text-neutral-600 transition-colors duration-100 hover:bg-black/5 active:bg-black/10"
                >
                  <div className={cn("flex size-4 shrink-0 items-center justify-center rounded", sv.className)}>{dot}</div>
                  <div className="relative min-w-0 flex-1">
                    <span className="absolute inset-0 transition-opacity group-hover:opacity-0">{sv.name}</span>
                    <span className="flex w-full min-w-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                      <span className="min-w-0 truncate">{sv.label}</span>
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-arrow-up-right size-3 shrink-0 text-neutral-500">
                        <path d="M7 7h10v10" />
                        <path d="M7 17 17 7" />
                      </svg>
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        </Field>
      </div>
      <div className="mt-6 hidden lg:block">
        <a className="group/dub-cta-card relative block rounded-xl border border-neutral-200 bg-white p-4" href={s.cta.href}>
          <div className="absolute right-2 top-2 z-10 rounded-full border border-neutral-200 bg-gradient-to-b from-white/50 to-transparent p-2.5 opacity-0 backdrop-blur-lg transition-opacity hover:bg-neutral-50 group-hover/dub-cta-card:opacity-100">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-arrow-right size-4 -rotate-45">
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </div>
          <div className="flex aspect-[1800/944] w-full items-center justify-center rounded-lg border border-neutral-100 bg-neutral-50">
            <KomputyLogo />
          </div>
          <p className="font-display mt-4 text-lg font-bold">{s.cta.title}</p>
          <p className="mt-1 text-sm text-neutral-500 underline-offset-4 group-hover/dub-cta-card:underline">{s.cta.description}</p>
        </a>
      </div>
    </aside>
  );
}
