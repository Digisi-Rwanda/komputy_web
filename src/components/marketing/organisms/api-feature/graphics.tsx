type P = { className?: string };

const icon = (d: string) =>
  function Icon({ className }: P) {
    return (
      <svg className={className} height="18" width="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={d} />
      </svg>
    );
  };

/** Slide icons. */
export const ReproducibleIcon = icon("M14.25 9a5.25 5.25 0 1 1-1.54-3.71M14.25 3.25v2.5h-2.5M6.75 9l1.5 1.5 3-3");
export const MakerCheckerIcon = icon("M6.25 7.75a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5M1.75 15.25c0-2.5 2-4.5 4.5-4.5s4.5 2 4.5 4.5M11.25 9.75l1.5 1.5 3.5-3.5");
export const EvidenceIcon = icon("M10.25 1.75H4.75a1 1 0 0 0-1 1v12.5a1 1 0 0 0 1 1h8.5a1 1 0 0 0 1-1v-9.5zM10.25 1.75v4h4M6.25 9.75h5.5M6.25 12.75h3.5");

/** Generic file glyphs for the record tabs (no language or brand logos). */
export const recordIcons = {
  manifest: icon("M5.75 2.75c-1.5 0-2 .75-2 2v2.5c0 1-.75 1.75-1.5 1.75.75 0 1.5.75 1.5 1.75v2.5c0 1.25.5 2 2 2M12.25 2.75c1.5 0 2 .75 2 2v2.5c0 1 .75 1.75 1.5 1.75-.75 0-1.5.75-1.5 1.75v2.5c0 1.25-.5 2-2 2"),
  validation: icon("M3.75 2.75h10.5v12.5H3.75zM6.25 6.75l1 1 2-2M6.25 11.25l1 1 2-2M11 6.75h1M11 11.25h1"),
  signoff: icon("M2.75 14.25c2-1 3-3.5 4.5-3.5s.5 2.5 2 2.5 1.5-1.5 2.5-1.5 1 1 2.5 1M9.75 3.25l4 4M8.25 4.75l4-4 4 4-4 4z"),
};
