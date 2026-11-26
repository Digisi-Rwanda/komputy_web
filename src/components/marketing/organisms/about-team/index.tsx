import { GridSection } from "@/components/marketing/atoms/grid-section";
import { aboutTeamContent, type AboutTeamMember } from "@/content/pages/about";

const NETWORK_LABEL = {
  x: "X",
  github: "GitHub",
  linkedin: "LinkedIn",
} as const;

function SocialIcon({
  network,
}: {
  network: AboutTeamMember["socials"][number]["network"];
}) {
  if (network === "x")
    return (
      <svg
        width="300"
        height="300"
        viewBox="0 0 300 300"
        version="1.1"
        xmlns="http://www.w3.org/2000/svg"
        className="size-4 p-px [&_*]:fill-current"
      >
        <path
          stroke="currentColor"
          d="M178.57 127.15 290.27 0h-26.46l-97.03 110.38L89.34 0H0l117.13 166.93L0 300.25h26.46l102.4-116.59 81.8 116.59h89.34M36.01 19.54H76.66l187.13 262.13h-40.66"
        />
      </svg>
    );
  if (network === "github")
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        fill="currentColor"
        viewBox="0 0 24 24"
        className="size-4"
      >
        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
      </svg>
    );
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      className="size-4"
    >
      <path
        fill="currentColor"
        d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"
      />
    </svg>
  );
}

export function AboutTeam({
  content = aboutTeamContent,
}: {
  content?: typeof aboutTeamContent;
}) {
  return (
    <GridSection className="scroll-mt-16 border-y border-neutral-150" id="team">
      <div className="relative z-0 mx-auto max-w-grid-width border-x border-neutral-150 px-5 pb-14 pt-24">
        <div className="grid grid-cols-1 gap-x-24 gap-y-6 lg:grid-cols-2">
          <h2 className="max-w-[472px] text-3xl font-medium tracking-[-0.02em] text-neutral-900">
            {content.title[0]}
            <br />
            {content.title[1]}
          </h2>
          <div className="flex flex-col items-start gap-4">
            <p className="text-pretty text-lg leading-7 tracking-[-0.02em] text-neutral-500">
              {content.description}
            </p>
            <a
              className="group flex w-fit items-center gap-[3px] whitespace-nowrap text-sm font-medium tracking-[-0.02em] text-neutral-600 transition-colors hover:text-neutral-900"
              href={content.cta.href}
            >
              {content.cta.label}
              <svg
                height="18"
                width="18"
                viewBox="0 0 18 18"
                xmlns="http://www.w3.org/2000/svg"
                className="size-2.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 [&_*]:stroke-2"
              >
                <g fill="currentColor">
                  <polyline
                    fill="none"
                    points="6.5 2.75 12.75 9 6.5 15.25"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                  />
                </g>
              </svg>
            </a>
          </div>
        </div>
        <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4 lg:gap-12">
          {content.members.map((m) => (
            <div key={m.initials} className="flex flex-col gap-4">
              <div className="relative aspect-square w-full overflow-hidden rounded-lg">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 flex size-full items-center justify-center bg-neutral-100 text-3xl font-medium tracking-[-0.02em] text-neutral-500"
                >
                  {m.initials}
                </div>
                <div className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-black/5" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium leading-[1.5] text-neutral-900">
                  {m.name}
                </span>
                <span className="text-xs leading-[1.5] text-neutral-500">
                  {m.role}
                </span>
              </div>
              {m.socials.length > 0 && <div className="flex items-center gap-3">
                {m.socials.map((s) => (
                  <a
                    key={s.href}
                    target="_blank"
                    aria-label={`${m.name} on ${NETWORK_LABEL[s.network]}`}
                    className="shrink-0 text-neutral-700 transition-colors duration-75 hover:text-neutral-400"
                    href={s.href}
                  >
                    <SocialIcon network={s.network} />
                  </a>
                ))}
              </div>}
            </div>
          ))}
        </div>
      </div>
    </GridSection>
  );
}
