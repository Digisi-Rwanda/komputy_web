import type { Testimonial } from "@/components/marketing/molecules/testimonial-quote";
import { monogram } from "./logo-wall";

export const linksFeatureContent = {
  eyebrow: "Expected Credit Loss · IFRS 9",
  title: "Every provision, traceable to the row.",
  description:
    "Upload loan level snapshots. Komputy builds money weighted transition matrices, term structures, collateral aware LGD and month by month EAD, then reconciles the totals seven ways.",
  linkText: "See the ECL workflow",
  linkHref: "/services/ecl",
  features: [
    {
      key: "matrices",
      name: "Transition matrices per segment",
      description: "Money weighted PD matrices for every segment, pooled over the periods you choose.",
      learnMoreHref: "/services/ecl",
    },
    {
      key: "buildup",
      name: "Cure rate aware LGD",
      description: "LGD that credits cures and collateral, with EAD capped at outstanding and exceptions logged.",
      learnMoreHref: "/services/ecl",
    },
    {
      key: "movement",
      name: "Compare runs",
      description: "Put two runs side by side and explain the movement, stage by stage.",
      learnMoreHref: "/services/ecl",
    },
  ] as { key: "matrices" | "buildup" | "movement"; name: string; description: string; learnMoreHref: string }[],
  buildUp: [
    { label: "EAD", value: "25,412.10" },
    { label: "× PD", value: "0.0213" },
    { label: "× LGD", value: "41.2 %" },
    { label: "Discount", value: "(18.40)" },
    { label: "ECL", value: "204.55" },
  ],
  // shortcut: placeholder testimonial, replace with a real approved customer quote before launch
  testimonial: {
    company: "Kivu Commercial Bank",
    logo: monogram("Kivu Commercial Bank"),
    name: "Grace Mukamana",
    title: "Head of Credit Risk",
    avatar: monogram("Grace Mukamana"),
    quote: "We closed Q3 provisioning in two days instead of three weeks, and the auditors had nothing to chase.",
    story: "/customers/kivu-commercial-bank",
  } satisfies Testimonial,
};
