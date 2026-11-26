import type { RichSegment } from "@/content/pages/pricing";

export const landingFaq = {
  title: "Questions, answered.",
  items: [
    { question: "How does the free trial work?", answer: [{ text: "Pick a service when you sign up. You get 14 days and 3 ECL runs or 10 leases, with sample data. No card needed. Existing work stays available after the trial." }] },
    { question: "Can I add a service later without a new account?", answer: [{ text: "Yes. Services are switched on per workspace, so your team, settings and audit history carry over. Ask from Admin → Services and we'll set it up." }] },
    { question: "Where is our data stored and who can see it?", answer: [{ text: "Each workspace is isolated. Data is encrypted in transit and at rest. Komputy staff see counts and metadata only (never your results) unless an administrator approves a time limited support session, which is logged." }] },
    { question: "Do you support SICR rules and macro scenarios?", answer: [{ text: "Stages come from your input file in engine v1.3.0. Configurable SICR rules and forward looking macro scenarios are on the methodology roadmap." }] },
    { question: "How do you price?", answer: [{ text: "Per service, by contract. There's no card payment in the app. We agree a package with you and switch it on. See the " }, { text: "pricing page", href: "/pricing" }, { text: " for starting points." }] },
    { question: "Can we export everything?", answer: [{ text: "Yes. Every run has a bundle with inputs, validation reports, methodology and output workbooks, and the full audit log exports to CSV." }] },
  ] satisfies { question: string; answer: RichSegment[] }[],
};
