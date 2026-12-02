import { hero } from "@/data/content";

// Photos in public/about: Pexels (free licence), converted to WebP.

export const aboutHeroContent = {
  label: "About Komputy",
  title: hero.title,
  story: [
    "Komputy exists so finance and risk teams spend their time on judgement and impact, not on spreadsheets, reconciliations and chasing evidence.",
    "We are a small team in Kigali combining credit risk, accounting and engineering, building IFRS 9 and IFRS 16 tools for the banks, lessors and microfinance institutions we know best. Backed by FSC (Rwanda) Limited.",
  ],
  primary: { label: "Meet the team", href: "#team" },
  secondary: { label: "Talk to us", href: "/contact" },
  photos: {
    main: {
      src: "/about/story-team.webp",
      alt: "A finance team gathered around a table, agreeing on a plan",
    },
    detail: {
      src: "/about/story-detail.webp",
      alt: "Hands reviewing printed charts beside a laptop and calculator",
    },
  },
  chip: "Built in Kigali · for East African finance teams",
  // Product facts only (true today); no invented company numbers.
  facts: [
    { value: 2, suffix: "", label: "live services, ECL and Leases" },
    { value: 40, suffix: "+", label: "input checks before every run" },
    { value: 6, suffix: "", label: "steps from upload to sign off" },
    { value: 1, suffix: "", label: "workspace for every entity" },
  ],
};

export const aboutValuesContent = {
  label: "Our values",
  title: "What we hold ourselves to.",
  description:
    "The four rules behind every screen, report and number in Komputy.",
  backedBy: "Backed by FSC (Rwanda) Limited",
  values: [
    {
      title: "Traceable",
      description:
        "Every figure links back to the inputs, assumptions and approvals behind it, from the loan tape to the journal.",
      image: "/about/value-traceable.webp",
      alt: "A finance report with charts held up for review",
      featured: true,
    },
    {
      title: "Reproducible",
      description:
        "Inputs are hashed and engine versions pinned on every run. Run it again next year and get the same answer.",
      image: "/about/value-reproducible.webp",
      alt: "A laptop showing financial charts beside printed reports",
    },
    {
      title: "Plain English",
      description:
        "Methodology, reports and the product are written so a board member, an auditor and an analyst can all read them.",
      image: "/about/value-plain-english.webp",
      alt: "Two colleagues talking through a piece of work in a meeting room",
    },
    {
      title: "Secure by default",
      description:
        "Workspace isolation, encryption in transit and at rest, and support access only with your admin's approval.",
      image: "/about/value-secure.webp",
      alt: "Printed reports and a notebook on a desk next to a laptop",
    },
  ],
};

export type AboutTeamMember = {
  name: string;
  role: string;
  bio: string;
  photo: string;
  socials: { network: "linkedin" | "x"; href: string }[];
};

// shortcut: stock portraits (Pexels) and generic names as placeholders; replace with the real team's headshots
// (3:4, ≥1200×1600, plain light background), names, bios and profile links before launch.
export const aboutTeamMembers: AboutTeamMember[] = [
  {
    name: "Your name",
    role: "Founder and CEO",
    bio: "Sets direction and works with every customer on their first close. Background in credit risk and banking.",
    photo: "/about/team-1.webp",
    socials: [
      { network: "linkedin", href: "https://www.linkedin.com" },
      { network: "x", href: "https://x.com" },
    ],
  },
  {
    name: "Your name",
    role: "Head of Credit Risk",
    bio: "Owns the ECL methodology: staging, PD curves, LGD and EAD, and the review each client gets.",
    photo: "/about/team-2.webp",
    socials: [{ network: "linkedin", href: "https://www.linkedin.com" }],
  },
  {
    name: "Your name",
    role: "Engineering Lead",
    bio: "Builds the calculation engine and keeps every run reproducible and every workspace isolated.",
    photo: "/about/team-3.webp",
    socials: [
      { network: "linkedin", href: "https://www.linkedin.com" },
      { network: "x", href: "https://x.com" },
    ],
  },
  {
    name: "Your name",
    role: "Product Designer",
    bio: "Turns IFRS workflows into screens a busy finance team can follow without a manual.",
    photo: "/about/team-4.webp",
    socials: [{ network: "linkedin", href: "https://www.linkedin.com" }],
  },
  {
    name: "Your name",
    role: "Implementation Lead",
    bio: "Gets your data loaded, mapped and checked, and your first period signed off.",
    photo: "/about/team-5.webp",
    socials: [{ network: "linkedin", href: "https://www.linkedin.com" }],
  },
  {
    name: "Your name",
    role: "Customer Success",
    bio: "Your contact after go live: questions, new entities, new services and audit season.",
    photo: "/about/team-6.webp",
    socials: [
      { network: "linkedin", href: "https://www.linkedin.com" },
      { network: "x", href: "https://x.com" },
    ],
  },
];

export const aboutTeamContent = {
  label: "Our team",
  title: "The people behind Komputy.",
  description:
    "A small team in Kigali combining credit risk, accounting and engineering.",
  members: aboutTeamMembers,
};
