import type { LogoMark as Mark } from "@/content/landing/customer-proof";

// Simple monochrome marks for the placeholder institutions (currentColor, 28px).
const MARKS: Record<Mark, string> = {
  peaks: "M2 22 10 9l5 7 4-5 7 11Z",
  gate: "M5 24V8l9-4 9 4v16h-5V12l-4-2-4 2v12Z",
  sun: "M4 18a10 10 0 0 1 20 0ZM3 21h22v2H3Zm4 3h14v2H7Z",
  waves:
    "M3 9c3-2 5-2 8 0s5 2 8 0 4-1 6 0v3c-2-1-3-1-6 0s-5 2-8 0-5-2-8 0Zm0 7c3-2 5-2 8 0s5 2 8 0 4-1 6 0v3c-2-1-3-1-6 0s-5 2-8 0-5-2-8 0Z",
  ridge: "M14 4 26 24H2Zm0 8-5 8h10Z",
  acacia: "M3 10c3-5 19-5 22 0-4 2-18 2-22 0Zm10 2h2v13h-2Zm-6 13h14v1H7Z",
};

/** Placeholder institution mark (monochrome, currentColor). */
export function LogoMark({
  mark,
  className,
}: {
  mark: Mark;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 28 28"
      className={className}
      aria-hidden
      fill="currentColor"
      fillRule="evenodd"
    >
      <path d={MARKS[mark]} />
    </svg>
  );
}
