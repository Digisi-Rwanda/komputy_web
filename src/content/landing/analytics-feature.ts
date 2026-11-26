import type { Testimonial } from "@/components/marketing/molecules/testimonial-quote";
import { monogram } from "./logo-wall";

/** Kept for `molecules/customer-profile-grid`, which still types its cards from here. */
export type CustomerCard =
  | { type: "event"; icon: "invoice" | "signup"; title: string; date: string }
  | { type: "detail"; title: string; body: string }
  | { type: "utm"; title: string; rows: [string, string][] }
  | { type: "device"; title: string; flag: string; location: string; osIcon: string; os: string; device: string; browser: string }
  | { type: "referral"; url: string; referer: string; date: string }
  | { type: "profile"; image: string; imageAlt: string; name: string; email: string };

export const analyticsFeature = {
  product: "analytics" as const,
  eyebrow: "Results and reporting",
  title: "Results you can explain",
  description:
    "Stage splits, trends and segment coverage the moment a run finishes, with workbooks, disclosures and exports one click away.",
  linkText: "See the ECL workflow",
  linkHref: "/services/ecl",
  colorClassName: "text-green-600",
  features: [
    {
      icon: "stages",
      name: "Stage split",
      description: "Exposure and ECL by stage for every signed off run.",
      learnMoreHref: "/services/ecl",
    },
    {
      icon: "trend",
      name: "ECL trend",
      description: "Month by month provision by stage, so movement is never a surprise.",
      learnMoreHref: "/services/ecl",
    },
    {
      icon: "segments",
      name: "Segment coverage",
      description: "Exposure, ECL and coverage per segment, with change against the prior run.",
      learnMoreHref: "/services/ecl",
    },
  ] as const,
  // shortcut: placeholder testimonial, replace with a real approved customer quote before launch
  testimonial: {
    company: "Internal Audit",
    logo: monogram("Internal Audit"),
    name: "Jean Habimana",
    title: "Internal Auditor",
    avatar: monogram("Jean Habimana"),
    quote: "Sign off is a click, and the evidence is already there.",
    colorClassName: "text-green-600",
  } satisfies Testimonial,
};

export type AnalyticsFeatureContent = typeof analyticsFeature;
