import { Activity, BarChart3, Calculator, FileCheck2, Layers, ShieldCheck } from "lucide-react";

export type ComingSoon = {
  slug: "credit-scoring" | "ifrs17";
  title: string;
  description: string;
  headline: [string, string, string];
  promise: string;
  eta: string;
  doHead: string;
  doIntro: string;
  features: { icon: typeof Activity; title: string; text: string }[];
};

export const comingSoon: Record<ComingSoon["slug"], ComingSoon> = {
  "credit-scoring": {
    slug: "credit-scoring",
    title: "Credit Scoring (coming soon)",
    description: "Transparent scorecards built from your own repayment history, with a reason behind every decision. Join the waitlist for early access.",
    headline: ["Scores you can ", "explain", " to a loan committee."],
    promise: "Scorecards built from your own repayment history, with a reason behind every decision.",
    eta: "Early access in 2027", // TODO real data
    doHead: "What Credit Scoring will do.",
    doIntro: "Built to work with the ECL module, so scores and provisions share one source of truth.",
    features: [
      { icon: BarChart3, title: "Your own scorecards", text: "Built from your history, not a generic model." },
      { icon: ShieldCheck, title: "Reason codes", text: "Every score explained in plain words." },
      { icon: Activity, title: "Drift monitoring", text: "Know when a scorecard stops predicting." },
    ],
  },
  ifrs17: {
    slug: "ifrs17",
    title: "IFRS 17 (coming soon)",
    description: "Insurance contract measurement with the same audit trail as Komputy ECL and Leases. Join the waitlist for early access.",
    headline: ["Insurance contracts, ", "measured", " and explained."],
    promise: "GMM, PAA and VFA measurement from your policy data, with every movement traced to its source.",
    eta: "Early access in 2027", // TODO real data
    doHead: "What IFRS 17 will do.",
    doIntro: "Same workspace, same controls, same audit log as the modules you already use.",
    features: [
      { icon: Layers, title: "Portfolio grouping", text: "Cohorts and onerous tests, set once." },
      { icon: Calculator, title: "All three models", text: "GMM, PAA and VFA from one data file." },
      { icon: FileCheck2, title: "Disclosure-ready", text: "Roll-forwards that tie back to the ledger." },
    ],
  },
};
