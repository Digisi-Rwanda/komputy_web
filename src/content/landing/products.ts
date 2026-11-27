import type { ProductId } from "./footer";

export type ProductCard = {
  product: ProductId;
  title: string;
  description: string;
  status: "live" | "soon";
  bullets?: string[];
  outcome?: string;
  cta?: { label: string; href: string };
};

export const productsContent = {
  label: "Products",
  title: "One platform, every standard you report on.",
  description: "Start with the module you need. Add the next one to the same workspace when you are ready.",
  notify: { label: "Notify me", successText: "You are on the list." },
  cards: [
    {
      product: "ecl",
      title: "ECL (IFRS 9)",
      description: "Expected credit loss, signed off with evidence.",
      status: "live",
      bullets: [
        "Staging, PD curves, LGD and EAD in one run",
        "40+ input checks with plain English fixes",
        "Excel in, disclosures and ERP journals out",
      ],
      outcome: "Quarter end provisioning in days, not weeks.",
      cta: { label: "Start free trial", href: "/sign-up" },
    },
    {
      product: "leases",
      title: "Lease Accounting (IFRS 16)",
      description: "Lease accounting that closes on time.",
      status: "live",
      bullets: [
        "Schedules, right of use assets and liabilities per contract",
        "Maker and checker on every lease and journal",
        "Excel in, ERP journals and Note 14 out",
      ],
      outcome: "Lease journals that match the GL first time.",
      cta: { label: "Start free trial", href: "/sign-up" },
    },
    {
      product: "credit-score",
      title: "Credit Risk & Scoring",
      description: "Credit scorecards your risk committee can trust.",
      status: "soon",
    },
    {
      product: "ifrs17",
      title: "IFRS 17",
      description: "Insurance contracts measured and reported.",
      status: "soon",
    },
  ] satisfies ProductCard[],
};

export type ProductsContent = typeof productsContent;
