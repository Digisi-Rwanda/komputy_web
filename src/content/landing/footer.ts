import { LEGAL } from "@/data/legal";

export type ProductId = "ecl" | "leases" | "credit-score" | "ifrs17";

export type FooterLink = {
  name: string;
  href: string;
  product?: ProductId;
  target?: string;
};

export const footerContent = {
  homeHref: "/",
  // shortcut: placeholder social profiles, replace with real Komputy profile URLs before launch
  social: [
    { name: "LinkedIn", href: "https://www.linkedin.com", icon: "linkedin" },
    { name: "X", href: "https://x.com", icon: "twitter" },
  ] as { name: string; href: string; icon: "twitter" | "linkedin" }[],
  product: [
    { name: "ECL (IFRS 9)", href: "/#products", product: "ecl" },
    { name: "Lease Accounting", href: "/#products", product: "leases" },
    { name: "Credit Scoring", href: "/#products", product: "credit-score" },
    { name: "IFRS 17", href: "/#products", product: "ifrs17" },
    { name: "Customers", href: "/#customers" },
    { name: "Pricing", href: "/pricing" },
  ] as FooterLink[],
  resources: [
    { name: "Updates", href: "/updates" },
    { name: "Security", href: "/security" },
  ] as FooterLink[],
  company: [
    { name: "About", href: "/about" },
    { name: "Contact", href: "/contact" },
    { name: "Enterprise", href: "/enterprise" },
    { name: "Help", href: "/help" },
  ] as FooterLink[],
  legal: LEGAL.map(({ title, slug }) => ({ name: title, href: `/legal/${slug}` })) as FooterLink[],
  status: { label: "All systems operational", href: "/security" },
  poweredBy: "Powered by FSC (Rwanda) Limited",
  copyright: "Komputy",
};

export type FooterContent = typeof footerContent;
