import { twMerge } from "tailwind-merge";

// Later classes win on conflicts (e.g. a `className="hidden"` passed to a component with `inline-flex`).
export const cn = (...c: (string | false | null | undefined | 0)[]) => twMerge(c.filter(Boolean).join(" "));
