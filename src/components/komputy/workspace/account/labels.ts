// Account tabs: lib/nav's list plus the email templates preview (NA6).
export const ACCOUNT_TABS = ["profile", "emails", "security", "notifications", "appearance", "workspaces"] as const;
export type AccountTab = (typeof ACCOUNT_TABS)[number];
export const ACCOUNT_LABEL: Record<AccountTab, string> = { profile: "Profile", emails: "Emails", security: "Security", notifications: "Notifications", appearance: "Appearance", workspaces: "My workspaces" };
