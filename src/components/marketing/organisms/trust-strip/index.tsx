import { FileContent } from "@/components/icons/nucleo/file-content";
import { History } from "@/components/icons/nucleo/history";
import { Layers3 } from "@/components/icons/nucleo/layers-3";
import { Refresh2 } from "@/components/icons/nucleo/refresh2";
import { ShieldCheck } from "@/components/icons/nucleo/shield-check";
import { GridColumn, GridSection } from "@/components/marketing/atoms/grid-section";
import { trustItems } from "@/content/landing/hero";

const icons = { file: FileContent, security: ShieldCheck, layers: Layers3, refresh: Refresh2, audit: History };

/** Row of compliance and platform guarantees, sitting on the grid under the hero. */
export function TrustStrip({ items = trustItems }: { items?: typeof trustItems }) {
  return (
    <GridSection className="border-t">
      <GridColumn className="border-x">
        <ul className="animate-slide-up-fade motion-reduce:animate-fade-in grid grid-cols-2 divide-neutral-200 [--offset:10px] [animation-delay:350ms] [animation-duration:1s] [animation-fill-mode:both] sm:grid-cols-3 lg:grid-cols-6 lg:divide-x">
          {items.map(({ icon, label }) => {
            const Icon = icons[icon];
            return (
              <li key={label} className="flex items-center justify-center gap-2 px-2 py-4 text-center text-[13px] font-medium leading-tight text-neutral-600">
                <Icon className="size-4 shrink-0 text-neutral-500" />
                <span>{label}</span>
              </li>
            );
          })}
        </ul>
      </GridColumn>
    </GridSection>
  );
}
