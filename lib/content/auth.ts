// Copy for the auth screens: right-panel facts per screen, form option lists and /auth/error reasons.
export type Panel = { facts: [string, string, string]; foot: string };

const trial: Panel = { facts: ["Full features for 14 days", "Bring your own data, or use our sample portfolio", "Your data stays isolated and yours"], foot: "Trusted by finance and risk teams across East Africa" };
const secure: Panel = { facts: ["Sessions are short and signed", "Locked after repeated failed attempts", "Every sign-in lands in your audit log"], foot: "Encrypted in transit and at rest" };

export const panels = {
  signIn: { facts: ["Pick up where your team left off", "Every figure traced to its source", "Your data stays isolated and yours"], foot: "Trusted by finance and risk teams across East Africa" },
  mfa: { facts: ["Codes change every 30 seconds", "Backup codes work once each", "Trusted devices skip this for 30 days"], foot: "Two-step sign-in, on by default for admins" },
  signUp: trial,
  verify: { facts: ["Links expire after 24 hours", "One account per work email", "Look around in view-only mode meanwhile"], foot: "Uploads unlock once you verify" },
  reset: secure,
  invite: { facts: ["You join an existing workspace", "Your role is set by the person who invited you", "No new workspace or billing is created"], foot: "Invites expire after 7 days" },
  workspace: { facts: ["One login, every workspace you belong to", "Each workspace keeps its own data and roles", "Switch any time from the app header"], foot: "Workspaces are isolated by design" },
  error: secure,
} satisfies Record<string, Panel>;

export const COUNTRIES = ["Rwanda", "Kenya", "Uganda", "Tanzania", "Burundi", "DR Congo", "Ethiopia", "Nigeria", "Ghana", "South Africa", "Other"];
export const CURRENCIES = [["RWF", "Rwandan franc"], ["KES", "Kenyan shilling"], ["UGX", "Ugandan shilling"], ["TZS", "Tanzanian shilling"], ["USD", "US dollar"], ["EUR", "Euro"]] as const;
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const SIZES = [{ value: "1-50", label: "1-50" }, { value: "51-250", label: "51-250" }, { value: "250+", label: "250+" }];

/** /auth/error?code= → human message. */
export const AUTH_ERRORS: Record<string, { title: string; text: string; action: [string, string] }> = {
  "session-expired": { title: "Your session expired", text: "Sign in again to continue where you left off.", action: ["Sign in", "/sign-in"] },
  disabled: { title: "This account is disabled", text: "Your administrator disabled this account. Contact your workspace administrator.", action: ["Back to sign in", "/sign-in"] },
  suspended: { title: "This workspace is suspended", text: "You can still sign in and export, but not upload. Contact your account manager.", action: ["Choose a workspace", "/select-workspace"] },
  "sso-not-configured": { title: "SSO isn't set up yet", text: "Single sign-on isn't configured for your domain. Sign in with your email and password.", action: ["Sign in with password", "/sign-in"] },
  "invite-expired": { title: "This invite has expired", text: "Ask the person who invited you to send a new one.", action: ["Back to home", "/"] },
  "link-expired": { title: "This link has expired", text: "Links in our emails work once and expire. Request a new one.", action: ["Reset password", "/forgot-password"] },
};
