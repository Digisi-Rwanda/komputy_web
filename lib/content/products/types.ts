import type { LucideIcon } from "lucide-react";

/** Heading split around its highlighted words: [before, highlight, after]. */
export type Head = readonly [string, string, string?];

export type ProductCopy = {
  slug: "ecl" | "leases";
  name: string;
  eyebrow: string;
  h1: Head;
  intro: string;
  trialLabel: string;
  note: string;
  chips: readonly [string, string, string];
  /** in-page bar, in page order; ids match section ids */
  nav: readonly { id: string; label: string }[];
  stats: {
    value: number;
    prefix?: string;
    suffix?: string;
    label: string;
    note?: string;
  }[];
  steps: {
    eyebrow: string;
    title: Head;
    intro: string;
    items: { title: string; text: string; icon: LucideIcon }[];
  };
  special: {
    eyebrow: string;
    title: Head;
    intro: string;
    download: { label: string; href: string };
  };
  features: {
    title: Head;
    intro: string;
    items: { title: string; text: string; icon: LucideIcon }[];
    stat: { value: string; label: string };
  };
  reports: {
    eyebrow: string;
    title: Head;
    intro: string;
    items: { title: string; formats: string[] }[];
    audit: string;
  };
  testimonial: {
    name: string;
    role: string;
    org: string;
    photo: string;
    quote: string;
  };
  faq: { who: string; items: { q: string; a: string }[] };
  cta: string;
  next: { label: string; href: string };
};
