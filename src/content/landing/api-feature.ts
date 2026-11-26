/** Pre-highlighted code: lines of [color, text] tokens (shiki "min-light" palette). */
export type HighlightedCode = [color: string, text: string][][];

export type CodeSample = { slug: string; name: string; href: string; code: HighlightedCode };

const C = { key: "#D32F2F", str: "#22863A", num: "#1976D2", punct: "#24292EFF" };

/** Tokenises pretty JSON into min-light colours so the samples stay plain data. */
function highlightJson(value: unknown): HighlightedCode {
  return JSON.stringify(value, null, 2)
    .split("\n")
    .map((line) => {
      const tokens: [string, string][] = [];
      const re = /("(?:[^"\\]|\\.)*")(\s*:)?|(-?\d+(?:\.\d+)?|true|false|null)|([^"\d\-tfn]+|.)/g;
      for (const m of line.matchAll(re)) {
        if (m[1]) {
          tokens.push([m[2] ? C.key : C.str, m[1]]);
          if (m[2]) tokens.push([C.punct, m[2]]);
        } else if (m[3]) tokens.push([C.num, m[3]]);
        else tokens.push([C.punct, m[0]]);
      }
      return tokens;
    });
}

// shortcut: placeholder run records, replace with an exported sample run bundle before launch
const manifest = {
  run: "ECL-2026-09-KCB-014",
  engine: "v1.3.0",
  methodology: "IFRS 9 · PD transition matrices",
  reporting_month: "2026-09",
  inputs: {
    pd: { file: "pd_snapshot.xlsx", sha256: "9f2c4e1b…a71" },
    lgd: { file: "lgd_recoveries.xlsx", sha256: "3b8d07aa…c42" },
    ead: { file: "ead_balances.xlsx", sha256: "e61f5c93…0d8" },
  },
  rows: 48211,
};

const validation = {
  run: "ECL-2026-09-KCB-014",
  checks_passed: 41,
  warnings: 2,
  errors: 0,
  reconciliation: { checks: 7, passed: 7, tolerance: 0.01 },
  exceptions: [{ category: "ECL capped at outstanding", count: 3 }],
};

const signOff = {
  run: "ECL-2026-09-KCB-014",
  submitted_by: "E. Uwase",
  approved_by: "J. Habimana",
  approved_at: "2026-10-02T09:41:00Z",
  status: "locked",
  bundle: ["inputs", "validation_report", "methodology", "outputs"],
};

const samples = {
  manifest: { slug: "manifest", name: "run-manifest.json", href: "/security", code: highlightJson(manifest) },
  validation: { slug: "validation", name: "validation-report.json", href: "/security", code: highlightJson(validation) },
  signoff: { slug: "signoff", name: "sign-off.json", href: "/security", code: highlightJson(signOff) },
} satisfies Record<string, CodeSample>;

export type ApiFeatureKey = "reproducible" | "makerChecker" | "evidence";

export const apiFeatureContent = {
  eyebrow: "Audit trail",
  title: "Built for the audit, not just the deadline.",
  description: "Every run carries the record your auditors ask for: what went in, what was checked and who signed it off.",
  linkText: "Explore security",
  linkHref: "/security",
  features: [
    {
      key: "reproducible",
      name: "Reproducible",
      description: "Every run pins its engine version and input hashes. Rerun it next year, get the same answer.",
    },
    {
      key: "makerChecker",
      name: "Maker and checker",
      description: "The person who submits can't approve. Sign off locks the run.",
    },
    {
      key: "evidence",
      name: "Evidence on tap",
      description: "Inputs, validation reports, methodology and outputs in one bundle.",
      learnMoreHref: "/security",
    },
  ] as { key: ApiFeatureKey; name: string; description: string; learnMoreHref?: string }[],
  /** Tabs per slide, the slide's own record first. */
  tabs: {
    reproducible: [samples.manifest, samples.validation, samples.signoff],
    makerChecker: [samples.signoff, samples.manifest, samples.validation],
    evidence: [samples.validation, samples.manifest, samples.signoff],
  } satisfies Record<ApiFeatureKey, CodeSample[]>,
  security:
    "MFA, encryption in transit and at rest, data isolated per workspace, and our staff can't see your results without your consent.",
};
