import { Lock, Users, FileText, RefreshCw, Activity, ShieldCheck, type LucideIcon } from "lucide-react";

export const securityHero = {
  pdf: "/downloads/komputy-security-overview.pdf", // TODO real file
  reviewed: "Last reviewed November 2026", // TODO confirm
};

export const principles = [
  { title: "Isolation per workspace", text: "Every institution has its own workspace. No data is ever shared or mixed between clients." },
  { title: "Least privilege", text: "Roles decide who can see, prepare and approve. Nobody at Komputy reads your data without your approval." },
  { title: "Everything logged", text: "Every upload, change, override and approval is recorded with who, when and why." },
  { title: "You own your data", text: "Export everything at any time. When you leave, your data is deleted after 90 days." }, // TODO confirm retention
];

// TODO confirm every value below with engineering before launch.
export const controls: { icon: LucideIcon; title: string; facts: string[]; tag: string }[] = [
  { icon: Lock, title: "Encryption", facts: ["TLS 1.3 in transit", "AES-256 at rest", "Managed keys"], tag: "Always on" },
  { icon: Users, title: "Access", facts: ["MFA for every user", "Role-based permissions", "SSO on Enterprise"], tag: "Configurable" },
  { icon: FileText, title: "Audit log", facts: ["Every action, timestamped", "Tamper-evident", "Export to CSV"], tag: "Always on" },
  { icon: RefreshCw, title: "Backups & recovery", facts: ["Daily encrypted backups", "RPO 24h · RTO 4h", "Restore tested quarterly"], tag: "Automatic" },
  { icon: Activity, title: "Monitoring", facts: ["24/7 uptime checks", "Alerting on anomalies", "Public status page"], tag: "Always on" },
  { icon: ShieldCheck, title: "Secure development", facts: ["Code review on every change", "Dependency scanning", "Staged releases"], tag: "Process" },
];

export const aiPoints = [
  { title: "Off by default", text: "Only the workspace owner can switch it on, in settings." },
  { title: "Only what's needed", text: "Only the uploaded contract is sent. Nothing else from your workspace." },
  { title: "Not used for training", text: "Our AI provider does not train models on your documents." }, // TODO confirm provider terms
  { title: "Short retention", text: "The provider deletes inputs and outputs after processing, within 30 days at most." }, // TODO confirm
  { title: "A person decides", text: "Nothing is saved until a user confirms each value against its source." },
];

// TODO confirm: compliance status must be true on the day this ships.
export const compliance: { name: string; text: string; status: "done" | "progress"; href?: string }[] = [
  { name: "Rwanda data protection law (No 058/2021)", text: "Registered as a data processor.", status: "done" },
  { name: "Data Processing Agreement", text: "Standard DPA for every client.", status: "done", href: "/legal/dpa" },
  { name: "ISO 27001", text: "Information security certification.", status: "progress" },
  { name: "SOC 2 Type II", text: "Independent controls audit.", status: "progress" },
];

export const disclosureEmail = "security@komputy.com";
