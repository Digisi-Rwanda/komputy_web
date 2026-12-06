import { C } from "./theme";
import type { LinePoint, StageBar, GhostBar, Segment, DonutSlice, MatrixCell, Curve, WaterfallStep, HBarDatum, EquationTile, SankeyNode, SankeyFlow } from "./index";

// Sample data from the P02 chart sheet. Percentages are fractions.
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const cur = [0.0224, 0.0227, 0.0225, 0.0229, 0.0226, 0.0226, 0.0226, 0.0226, 0.0231, 0.0232, 0.0238, 0.024];
const prev = [0.0207, 0.0211, 0.0213, 0.0216, 0.0211, 0.0207, 0.0209, 0.0213, 0.0227, 0.0225, 0.0226, 0.0226];
export const coverage: LinePoint[] = months.map((label, i) => ({ label, value: cur[i], compare: prev[i] }));

export const eclByStage: StageBar[] = [
  ["RUN-0135", 2.05e6, 3.6e6, 6.4e6],
  ["RUN-0136", 2.12e6, 4.1e6, 6.8e6],
  ["RUN-0137", 2.08e6, 4.4e6, 6.9e6],
  ["RUN-0138", 2.03e6, 4.0e6, 6.5e6],
  ["RUN-0139", 2.0e6, 3.8e6, 6.6e6],
  ["RUN-0140", 2.1e6, 3.9e6, 6.3e6],
  ["RUN-0142", 2.1e6, 3.91e6, 6.83e6],
].map(([label, s1, s2, s3]) => ({ label: label as string, period: label === "RUN-0142" ? "Q3 2026" : undefined, s1: s1 as number, s2: s2 as number, s3: s3 as number }));

export const eclPerRun: GhostBar[] = [
  ["R0135", 11.9], ["R0136", 13.4], ["R0137", 12.2], ["R0138", 12.4], ["R0140", 12.3], ["R0141", 12.87], ["R0142", 12.85],
].map(([label, value]) => ({ label: label as string, value: value as number }));

export const exceptions: Segment[] = [
  { label: "Input validation", value: 35 },
  { label: "ECL cap", value: 2 },
  { label: "PD match", value: 0 },
  { label: "Reconciliation", value: 0 },
];

export const stageSplit: DonutSlice[] = [
  { label: "Stage 1", value: 0.71, color: C.s1 },
  { label: "Stage 2", value: 0.21, color: C.s2 },
  { label: "Stage 3", value: 0.08, color: C.s3 },
];
export const stageSplitTable = {
  head: ["Stage", "Exposure", "ECL", "Coverage"],
  rows: [
    ["Stage 1", "397.06M", "2.10M", "0.53%"],
    ["Stage 2", "116.78M", "3.91M", "3.35%"],
    ["Stage 3", "42.26M", "6.83M", "16.16%"],
  ],
};

export const matrixRows = ["Stage 1", "Stage 2", "Stage 3"];
export const matrixCols = ["Stage 1", "Stage 2", "Stage 3", "Offbooks"];
export const matrix: MatrixCell[][] = [
  [{ p: 0.824, amount: 8.2e6, count: 31 }, { p: 0.117, amount: 1.2e6, count: 4 }, { p: 0, amount: 0, count: 0 }, { p: 0.059, amount: 0.6e6, count: 2 }],
  [{ p: 0.188, amount: 0.9e6, count: 2 }, { p: 0.415, amount: 2.0e6, count: 4 }, { p: 0.397, amount: 1.9e6, count: 4 }, { p: 0, amount: 0, count: 0 }],
  [{ p: 0, amount: 0, count: 0 }, { p: 0, amount: 0, count: 0 }, { p: 1, amount: 12.9e6, count: 6 }, { p: 0, amount: 0, count: 0 }],
];

/** Smooth cumulative PD from month-1 level to month-60 level. */
const cum = (start: number, end: number, k: number) => Array.from({ length: 60 }, (_, i) => start + (end - start) * (1 - Math.exp(-k * i)) / (1 - Math.exp(-k * 59)));
export const cumulativePd: Curve[] = [
  { label: "Stage 1", color: C.s1, values: cum(0.22, 0.78, 0.025) },
  { label: "Stage 2", color: C.s2, values: cum(0.52, 0.92, 0.03) },
  { label: "Stage 3", color: C.s3, values: Array(60).fill(1) },
];

export const eclMovement: WaterfallStep[] = [
  { label: "Opening", value: 12.87, total: true },
  { label: "New loans", value: 0.42 },
  { label: "Derecog.", value: -0.38 },
  { label: "Stage migration", value: 0.31 },
  { label: "PD change", value: -0.21 },
  { label: "LGD change", value: -0.13 },
  { label: "Closing", value: 12.85, total: true },
];

export const eclBySegment: HBarDatum[] = [
  { label: "Retail", value: 5812440 },
  { label: "SME", value: 3401220 },
  { label: "Corporate", value: 2160904 },
  { label: "Mortgage", value: 1471645 },
];

export const segmentPerformance = [
  { segment: "Corporate", mix: [0.55, 0.3, 0.15], ecl: "2.10M", trend: [3, 4, 3.6, 4.4, 4.2, 5, 5.2, 5.1], delta: 0.024 },
  { segment: "SME", mix: [0.5, 0.25, 0.25], ecl: "3.91M", trend: [3, 3.4, 4.2, 4, 4.8, 5, 4.9, 5.1], delta: -0.002 },
  { segment: "Retail", mix: [0.6, 0.3, 0.1], ecl: "1.14M", trend: [4, 4.2, 4.1, 4.4, 4.3, 4.5, 4.4, 4.6], delta: 0.011 },
];

export const eclDecomposition: EquationTile[] = [
  { label: "PD · lifetime", value: "93.8%", caption: "Stage 1 · cumulative" },
  { label: "LGD", value: "2.8%", caption: "after collateral" },
  { label: "EAD", value: "1.96M", caption: "disc. exposure" },
  { label: "ECL", value: "49,552", caption: "USD · this loan" },
];

export const flowLeft: SankeyNode[] = [
  { label: "S1", color: C.s1, wash: "#8FD4B3" },
  { label: "S2", color: C.s2, wash: "#EDCB73" },
  { label: "S3", color: C.s3, wash: "#E99A98" },
];
export const flowRight: SankeyNode[] = [...flowLeft.slice(0, 2), { label: "OFF", color: C.off, wash: "#C5D0D3" }];
export const stageFlows: SankeyFlow[] = [
  { from: 0, to: 0, value: 25 }, { from: 0, to: 1, value: 4 }, { from: 0, to: 2, value: 2 },
  { from: 1, to: 0, value: 2 }, { from: 1, to: 1, value: 2 }, { from: 1, to: 2, value: 2 },
  { from: 2, to: 2, value: 6 },
];

export const marginalPd = [0.04, 0.035, 0.03, 0.028, 0.025, 0.022, 0.02, 0.018, 0.016, 0.015, 0.014, 0.013];
