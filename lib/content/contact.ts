export const contactTopics = [
  { value: "demo", label: "Book a demo" },
  { value: "sales", label: "Sales" },
  { value: "support", label: "Support" },
  { value: "security", label: "Security" },
  { value: "partnership", label: "Partnership" },
] as const;
export type ContactTopic = (typeof contactTopics)[number]["value"];

export const contactInfo = {
  emails: ["sales@komputy.com", "support@komputy.com"],
  hours: ["Mon to Fri, 8:00 to 17:00", "East Africa Time (UTC+3)"],
  office: ["Kigali Heights, KG 7 Ave", "Kigali, Rwanda"],
  maps: "https://www.google.com/maps/search/?api=1&query=Kigali+Heights",
};

export const countries = ["Rwanda", "Kenya", "Uganda", "Tanzania", "Burundi", "DR Congo", "Ethiopia", "Nigeria", "Ghana", "South Africa", "Zambia", "Other"];
