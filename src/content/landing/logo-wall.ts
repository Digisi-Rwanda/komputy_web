export type LogoWallQuote = {
  quote: string;
  name: string;
  avatar: string;
  role: string;
  company: string;
};

export type LogoWallItem = {
  id: string;
  name: string;
  /** Case study (`/customers/<id>`) or the customers index. */
  path: string;
  /** Shows the "Case study" corner tag. */
  caseStudy?: boolean;
  quote?: LogoWallQuote;
};

/** First letters of the first two words, e.g. "Kivu Commercial Bank" -> "KC". */
export const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

/** Neutral monogram avatar as a data URI, so placeholder people need no photo files. */
export const monogram = (name: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#EAF3F8"/><text x="32" y="40" font-family="system-ui,sans-serif" font-size="22" font-weight="600" text-anchor="middle" fill="#46607A">${initials(name)}</text></svg>`,
  )}`;

const person = (name: string, role: string, company: string, quote: string): LogoWallQuote => ({
  quote,
  name,
  avatar: monogram(name),
  role,
  company,
});

// shortcut: placeholder institutions and testimonials, replace with real customers and approved quotes before launch
export const logoWallContent = {
  tagline: "Trusted by finance and risk teams at banks, lessors and microfinance institutions.",
  viewAll: { label: "View all customers", href: "/customers" },
  caseStudyLabel: "Case study",
  /** Mobile shows 6 at a time and flips to the next 6 every `intervalMs` (paused on hover). */
  intervalMs: 3500,
  logos: [
    {
      id: "kivu-commercial-bank",
      name: "Kivu Commercial Bank",
      path: "/customers/kivu-commercial-bank",
      caseStudy: true,
      quote: person(
        "Grace Mukamana",
        "Head of Credit Risk",
        "Kivu Commercial Bank",
        "We closed Q3 provisioning in two days instead of three weeks, and the auditors had nothing to chase.",
      ),
    },
    {
      id: "northgate-leasing",
      name: "Northgate Leasing",
      path: "/customers/northgate-leasing",
      caseStudy: true,
      quote: person(
        "Samuel Okello",
        "Financial Controller",
        "Northgate Leasing",
        "Lease journals finally match the GL on the first try.",
      ),
    },
    { id: "great-lakes-savings", name: "Great Lakes Savings", path: "/customers" },
    {
      id: "lakeshore-microfinance",
      name: "Lakeshore Microfinance",
      path: "/customers/lakeshore-microfinance",
      caseStudy: true,
      quote: person(
        "Eric Uwase",
        "Risk Analyst",
        "Lakeshore Microfinance",
        "The validation report caught duplicates we'd carried for a year.",
      ),
    },
    { id: "highland-credit-union", name: "Highland Credit Union", path: "/customers" },
    { id: "savanna-trust-bank", name: "Savanna Trust Bank", path: "/customers" },
    { id: "equator-asset-finance", name: "Equator Asset Finance", path: "/customers" },
    { id: "rift-valley-bank", name: "Rift Valley Bank", path: "/customers" },
    { id: "unity-microcredit", name: "Unity Microcredit", path: "/customers" },
    { id: "coastline-leasing", name: "Coastline Leasing", path: "/customers" },
    { id: "meridian-sacco", name: "Meridian Sacco", path: "/customers" },
    { id: "summit-development-bank", name: "Summit Development Bank", path: "/customers" },
  ] as LogoWallItem[],
};

export type LogoWallContent = typeof logoWallContent;
