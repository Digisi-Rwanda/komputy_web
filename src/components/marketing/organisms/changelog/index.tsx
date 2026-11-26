import { GridColumn, GridSection } from "@/components/marketing/atoms/grid-section";
import { ChangelogCard } from "@/components/marketing/molecules/changelog-card";
import { changelogContent } from "@/content/landing/changelog";

export function Changelog({ content = changelogContent }: { content?: typeof changelogContent }) {
  const last = content.entries.length - 1;
  return (
    <GridSection className="border-y">
      <GridColumn className="border-x">
        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="flex w-full flex-col items-center px-4 py-14 text-center md:items-start md:px-10 md:text-left">
            <h2 className="font-display text-balance text-3xl font-medium italic text-neutral-900 sm:text-4xl">
              {content.title}
            </h2>
            <p className="mt-3 text-pretty text-lg text-neutral-500">{content.description}</p>
            <a
              className="mt-8 block w-fit whitespace-nowrap rounded-lg border border-neutral-300 bg-white px-4 py-3 text-sm font-medium leading-none text-neutral-900 outline-none transition-[background-color,box-shadow] hover:bg-neutral-50 hover:ring hover:ring-black/10 focus-visible:ring-4 focus-visible:ring-black/20 active:bg-neutral-100"
              href={content.cta.href}
            >
              {content.cta.label}
            </a>
          </div>
          <ul className="border-grid-border [mask-image:linear-gradient(black_50%,transparent)] max-md:border-t md:border-l">
            {content.entries.map((entry, i) => (
              <li key={entry.href}>
                <ChangelogCard entry={entry} position={i === 0 ? "first" : i === last ? "last" : "middle"} />
              </li>
            ))}
          </ul>
        </div>
      </GridColumn>
    </GridSection>
  );
}
