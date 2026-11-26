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
    { name: "ECL (IFRS 9)", href: "/services/ecl", product: "ecl" },
    { name: "Lease Accounting", href: "/services/leases", product: "leases" },
    { name: "Credit Scoring", href: "/services/credit-score", product: "credit-score" },
    { name: "IFRS 17", href: "/services/ifrs17", product: "ifrs17" },
    { name: "Pricing", href: "/pricing" },
    { name: "Enterprise", href: "/enterprise" },
  ] as FooterLink[],
  resources: [
    { name: "Updates", href: "/updates" },
    { name: "Security", href: "/security" },
    { name: "Help center", href: "/help" },
    { name: "Customers", href: "/customers" },
  ] as FooterLink[],
  company: [
    { name: "About", href: "/about" },
    { name: "Contact", href: "/contact" },
    { name: "Book a demo", href: "/contact?topic=demo" },
  ] as FooterLink[],
  legal: LEGAL.map(({ title, slug }) => ({ name: title, href: `/legal/${slug}` })) as FooterLink[],
  status: { label: "All systems operational", href: "/security" },
  poweredBy: "Powered by FSC (Rwanda) Limited",
  copyright: "Komputy",
};

export type FooterContent = typeof footerContent;
