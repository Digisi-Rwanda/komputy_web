// Demo figures for the marketing site graphics only (never app data).
// Data access used by pages. Swap these bodies for API calls later; signatures stay.
import * as d from "@/content/demo/data";

export const getWorkspace = (id = "ws-kivu") => d.workspaces.find((w) => w.id === id)!;
export const getWorkspaces = () => d.workspaces;
export const getMe = () => d.me;
export const getMembers = () => d.members;
export const getRuns = () => d.runs;
export const getRun = (id: string) => d.run(id);
export const getSegments = () => d.segments;
export const getEclTrend = () => d.eclTrend;
export const getMovement = () => d.movement;
export const getPdMatrix = () => d.pdMatrix;
export const getNotifications = () => d.notifications;
export const getAudit = () => d.audit;
export const getAttention = () => d.attention;
export const getSegmentsSetup = () => d.segmentsSetup;
export const getCollateralSetup = () => d.collateralSetup;
export const getThresholds = () => d.thresholds;
export { TODAY } from "@/content/demo/data";
export type { Segment, CollateralType, Threshold } from "@/content/demo/data";
export type { AttentionItem } from "@/content/demo/data";
export * as results from "@/content/demo/results";
