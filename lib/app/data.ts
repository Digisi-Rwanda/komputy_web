// The one place screens get data. Each function is named after its Komputy endpoint;
// shortcut: returns fixtures, swap the body for `apiFetch(<endpoint>)` when the API is connected.
import * as f from "./fixtures.ts";
import { run143Row } from "./fx/run.ts";

export const getHub = async () => ({ products: f.products, checklist: f.setupChecklist, attention: f.hubAttention, latest: f.eclLatest, quota: f.quota }); // GET /api/entitlements/services + /api/workspaces/current/attention
export const getHome = async () => ({ kpis: f.homeKpis, trend: f.eclTrend, pending: f.pendingActions, activity: f.recentActivity, close: f.closeProgress }); // GET /api/ecl/trend + /api/workspaces/current/attention
export const getEclDashboard = async (empty = false) =>
  empty ? null : { latest: f.eclLatest, history: f.stageHistory, coverage: f.coverageTrend, movement: f.movement, insights: f.insights, runs: f.runs.slice(0, 5), attention: f.eclAttention, quota: f.quota }; // GET /api/ecl/dashboard
export const getRuns = async () => ({ runs: [run143Row, ...f.runs], total: f.runsTotal + 1, failed: f.failedRun, quota: f.quota }); // GET /api/ecl/runs + /api/ecl/quota
export const getNotifications = async () => ({ items: f.notifications, prefs: f.notificationPrefs, muted: f.mutedProducts }); // GET /api/notifications, /preferences
export const getActivity = async () => ({ events: f.activity, total: f.activityTotal, detail: f.activityDetail }); // GET /api/activity
export const getNewRun = async () => ({ run: f.newRun, quota: { ...f.quota, used: f.quota.used + 1 }, engine: f.engine }); // GET /api/ecl/defaults + /api/ecl/quota
export const getPdPreview = async () => ({
  files: f.pdFiles, checking: f.pdChecking, formatChecks: f.pdFormatChecks, checks: f.pdBusinessChecks, engineNote: f.pdEngineNote,
  checkedMeta: f.pdCheckedMeta, segments: f.pdSegments, matrix: f.pdMatrix, loans: f.pdLoanRows, loansTotal: f.pdLoansTotal, formatList: f.pdFormatList,
  steps: f.pdTermSteps, cumulative: f.pdCumulative, termRows: f.pdTermRows(), powers: f.pdPowers, blocking: f.pdBlocking,
}); // GET /api/ecl/runs/:id/pd-preview
export const getLgd = async () => ({ file: f.lgdFile, collateral: f.collateral, coverage: f.collateralCoverage, checks: f.lgdChecks, checkList: f.lgdCheckList, loans: f.lgdLoans, exceptions: f.lgdExceptions }); // GET /api/ecl/runs/:id/validation-jobs/:jobId
