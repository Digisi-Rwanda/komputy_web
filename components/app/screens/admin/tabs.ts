// Plain module (not "use client") so server pages can read the tab lists.
export const ADMIN_TABS = [["Profile", "profile"], ["Members", "members"], ["Security", "security"], ["Products & plan", "plan"], ["Requests", "requests"], ["Audit log", "audit"], ["Danger zone", "danger"]] as const;
export const ACCOUNT_TABS = [["Profile", "profile"], ["Security", "security"], ["Appearance", "appearance"], ["Notifications", "notifications"]] as const;
export const ADMIN_SECTIONS = ADMIN_TABS.map((t) => t[1]) as string[];
export const ACCOUNT_SECTIONS = ACCOUNT_TABS.map((t) => t[1]).filter((s) => s !== "notifications") as string[];
