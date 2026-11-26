import {
  Reveal,
  RevealRoot,
} from "@/components/marketing/organisms/enterprise-team/motion-parts";
import type { EnterpriseGraphicRow } from "@/content/pages/enterprise";

const ease: [number, number, number, number] = [0.215, 0.61, 0.355, 1];

/** Square card graphic (same 340px scaled box as dub's illustrations): staggered rows of monogram, label, badge. */
export function EnterpriseFeatureGraphic({
  rows,
  aspect = "aspect-square max-h-[400px]",
}: {
  rows: EnterpriseGraphicRow[];
  aspect?: string;
}) {
  return (
    <RevealRoot
      aria-hidden="true"
      className={`relative ${aspect} w-full cursor-default overflow-hidden [container-type:inline-size]`}
    >
      <div
        className="absolute left-1/2 top-1/2 flex flex-col justify-center gap-2.5 px-2 [mask-image:linear-gradient(black_70%,transparent_98%)]"
        style={{
          width: "340px",
          height: "340px",
          marginLeft: "-170px",
          marginTop: "-170px",
          scale: "calc(min(100cqw, 340px) / 340px)",
        }}
      >
        {rows.map((r, i) => (
          <Reveal
            key={r.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.5, ease }}
          >
            <div className="relative flex w-full items-center gap-3 rounded-xl border border-neutral-200/60 bg-neutral-50 py-2 pl-2 pr-2.5 shadow-[0_2px_6px_0_#00000008]">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-neutral-200 text-[11px] font-semibold text-neutral-700">
                {r.initials}
              </div>
              <span className="min-w-0 truncate text-xs font-semibold text-neutral-800">
                {r.label}
              </span>
              <Reveal
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                  type: "spring",
                  duration: 0.4,
                  bounce: 0.3,
                  delay: i * 0.5 + 0.55,
                }}
                className="ml-auto shrink-0"
              >
                <div className="whitespace-nowrap rounded-md bg-neutral-800 px-2.5 py-1 text-[11px] font-medium text-white">
                  {r.badge}
                </div>
              </Reveal>
            </div>
          </Reveal>
        ))}
      </div>
    </RevealRoot>
  );
}
