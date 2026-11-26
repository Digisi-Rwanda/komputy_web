import { TABS } from "@/lib/nav";

export type AdminTab = (typeof TABS.admin)[number];
export const ADMIN_LABEL: Record<AdminTab, string> = { overview: "Overview", members: "Members", services: "Services & usage", requests: "Requests", profile: "Profile", security: "Security", "audit-log": "Audit log", "danger-zone": "Danger zone" };
