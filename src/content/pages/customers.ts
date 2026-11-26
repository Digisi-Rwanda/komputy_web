import { logoWallContent, type LogoWallContent } from "@/content/landing/logo-wall";
import { customerStories } from "./customer-stories";

export type FeaturedStory = {
  name: string;
  title: string;
  gradientClassName: string;
  href: string;
};

export type ShowcaseTestimonial = {
  company: string;
  /** Position of the large glass monogram behind the quote. */
  markClassName: string;
  name: string;
  role: string;
  quote: string;
  story?: string;
  glow: {
    left: string;
    center: string;
    right: string;
    spread: [number, number];
  };
};

export type CustomerCard = {
  name: string;
  /** Case study link; cards without one render as plain wordmark tiles. */
  href?: string;
  /** shown under the "Featured" tab */
  featured: boolean;
  categories: string[];
};

const gradients = ["bg-[#1d4ed8]", "bg-[#0f766e]", "bg-[#7c3aed]"];

export const customersHeroContent = {
  title: "Meet our customers",
  description:
    "Banks, lessors and microfinance institutions use Komputy to run IFRS 9 and IFRS 16 with evidence their auditors can follow.",
  primaryCta: { label: "Start free trial", href: "/sign-up" },
  secondaryCta: { label: "Talk to sales", href: "/contact?topic=sales" },
  stories: customerStories.map((s, i) => ({
    name: s.company,
    title: s.title,
    gradientClassName: gradients[i % gradients.length],
    href: `/customers/${s.slug}`,
  })) satisfies FeaturedStory[],
};

/** Same wordmark wall as the home page, without the tagline row. */
export const customersLogoGridContent: LogoWallContent = {
  ...logoWallContent,
  tagline: "",
};

// shortcut: placeholder testimonials and people from the old Komputy copy, replace with real approved quotes before launch
export const customersTestimonialsContent = {
  title: "Why finance and risk teams choose Komputy",
  viewAll: { label: "View all customers", href: "#customers-list" },
  autoAdvanceInterval: 4500,
  testimonials: [
    {
      company: "Kivu Commercial Bank",
      markClassName: "right-[60px] top-[-14px]",
      name: "Grace Mukamana",
      role: "Head of Credit Risk",
      quote: "We closed Q3 provisioning in two days instead of three weeks, and the auditors had nothing to chase.",
      story: "/customers/kivu-commercial-bank",
      glow: { left: "#1d4ed8", center: "#3b82f6", right: "#1d4ed8", spread: [-83, 89] },
    },
    {
      company: "Northgate Leasing",
      markClassName: "right-[60px] top-[-14px]",
      name: "Samuel Okello",
      role: "Financial Controller",
      quote: "Lease journals finally match the GL on the first try.",
      story: "/customers/northgate-leasing",
      glow: { left: "#0f766e", center: "#14b8a6", right: "#0f766e", spread: [-75, 92] },
    },
    {
      company: "Lakeshore Microfinance",
      markClassName: "right-[60px] top-[-14px]",
      name: "Jean Habimana",
      role: "Internal Audit",
      quote: "Sign off is a click, and the evidence is already there.",
      story: "/customers/lakeshore-microfinance",
      glow: { left: "#6d28d9", center: "#8b5cf6", right: "#6d28d9", spread: [-92, 81] },
    },
  ] satisfies ShowcaseTestimonial[],
};

// shortcut: placeholder institution names (no real customers), replace with real customers who approved listing before launch
export const customersListContent = {
  id: "customers-list",
  title: "Trusted by finance and risk teams",
  featuredLabel: "Featured",
  categories: ["Banks", "Leasing", "Microfinance", "SACCOs", "Insurance"],
  readStoryLabel: "Read story",
  customers: [
    { name: "Kivu Commercial Bank", href: "/customers/kivu-commercial-bank", featured: true, categories: ["Banks"] },
    { name: "Northgate Leasing", href: "/customers/northgate-leasing", featured: true, categories: ["Leasing"] },
    { name: "Lakeshore Microfinance", href: "/customers/lakeshore-microfinance", featured: true, categories: ["Microfinance"] },
    { name: "Highland Savings Bank", featured: true, categories: ["Banks"] },
    { name: "Meridian Trust Bank", featured: true, categories: ["Banks"] },
    { name: "Savanna Equipment Finance", featured: true, categories: ["Leasing"] },
    { name: "Unity Teachers SACCO", featured: false, categories: ["SACCOs"] },
    { name: "Riverside Credit Union", featured: false, categories: ["SACCOs"] },
    { name: "Crestline Assurance", featured: false, categories: ["Insurance"] },
    { name: "Baobab Asset Leasing", featured: false, categories: ["Leasing"] },
    { name: "Hilltop Microcredit", featured: false, categories: ["Microfinance"] },
  ] satisfies CustomerCard[],
  addCompany: {
    title: "Add your institution",
    cta: { label: "Start your free trial", href: "/sign-up" },
  },
};

export const customersCtaContent = {
  title: "Run your next provision on Komputy",
  description: "Start a 14 day trial with sample data, or talk to us about your portfolio.",
  primaryCta: { label: "Start free trial", href: "/sign-up" },
  secondaryCta: { label: "Talk to sales", href: "/contact?topic=sales" },
};
