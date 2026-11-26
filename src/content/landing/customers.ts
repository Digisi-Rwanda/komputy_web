/** Quote text; `{ strong }` segments render bold. */
export type RichText = (string | { strong: string })[];

export type CustomerLogo = { kind: "logo"; name: string; logo: string; shortLink: string };

export type CustomerTestimonial = {
  kind: "testimonial";
  company: string;
  logo: string;
  /** Height class for the company logo (logos have different optical sizes). */
  logoClassName: string;
  accentColor: string;
  quote: RichText;
  /** min-width class of the product-tag column. */
  tagsClassName: string;
  tags: { product: "partners" | "links"; href: string; label: string }[];
  person: { name: string; title: string; avatar: string };
};

const svg = (w: number, h: number, body: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)}`;

/** Neutral wordmark: monogram square + name, no real brand art. */
const wordmark = (name: string) => {
  const w = 40 + name.length * 9;
  return svg(w, 28, `<rect x="0" y="2" width="24" height="24" rx="6" fill="#14B8A6"/><text x="12" y="19" font-family="system-ui,sans-serif" font-size="12" font-weight="600" fill="#0B2D4D" text-anchor="middle">${name[0]}</text><text x="32" y="19" font-family="system-ui,sans-serif" font-size="15" font-weight="600" fill="#0B2D4D">${name}</text>`);
};

const avatar = (initials: string) =>
  svg(48, 48, `<rect width="48" height="48" fill="#EAF3F8"/><text x="24" y="30" font-family="system-ui,sans-serif" font-size="16" font-weight="600" fill="#46607A" text-anchor="middle">${initials}</text>`);

const card = (company: string, quote: RichText, name: string, title: string, initials: string, accentColor: string): CustomerTestimonial => ({
  kind: "testimonial",
  company,
  logo: wordmark(company),
  logoClassName: "h-full",
  accentColor,
  quote,
  tagsClassName: "min-w-28",
  tags: [],
  person: { name, title, avatar: avatar(initials) },
});

export const customersContent = {
  title: "Finance teams that stopped dreading month end.",
  description: "Banks, lessors and microfinance institutions run IFRS 9 and IFRS 16 on Komputy.",
  cta: { label: "View customer stories", href: "/customers" },
  // shortcut: placeholder testimonials and institutions, replace with real approved quotes before launch
  tiles: [
    card("Kivu Commercial Bank", ["We closed Q3 provisioning in ", { strong: "two days instead of three weeks" }, ", and the auditors had nothing to chase."], "Grace Mukamana", "Head of Credit Risk, Kivu Commercial Bank", "GM", "#f54a00"),
    card("Lakeshore Microfinance", ["The validation report ", { strong: "caught duplicates we'd carried for a year" }, "."], "Eric Uwase", "Risk Analyst, Lakeshore Microfinance", "EU", "#025dc7"),
    card("Northgate Leasing", ["Lease journals ", { strong: "finally match the GL on the first try" }, "."], "Samuel Okello", "Financial Controller, Northgate Leasing", "SO", "#7c3aed"),
    card("Kivu Commercial Bank", ["Sign off is a click, and ", { strong: "the evidence is already there" }, "."], "Jean Habimana", "Internal Audit, Kivu Commercial Bank", "JH", "#000"),
  ] satisfies (CustomerLogo | CustomerTestimonial)[] as (CustomerLogo | CustomerTestimonial)[],
};
