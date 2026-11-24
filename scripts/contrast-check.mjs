// WCAG contrast of the theme tokens in src/app/globals.css: the navy page (:root), the darker sidebar (.theme-navy)
// and the print palette (@media print).
// Fails on any pair under its minimum. Usage: node scripts/contrast-check.mjs
import { readFileSync } from "node:fs";

const css = readFileSync(
  new URL("../src/app/globals.css", import.meta.url),
  "utf8",
);
const block = (selector) => {
  const at = css.indexOf(`${selector} {`);
  return at < 0 ? "" : css.slice(at, css.indexOf("\n}\n", at));
};
const vars = (text) =>
  Object.fromEntries(
    [...text.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [
      m[1],
      m[2].trim(),
    ]),
  );
const base = vars(block(":root"));
const navy = { ...base, ...vars(block(".theme-navy")) };
const paper = { ...base, ...vars(block("  :root, .theme-navy")) }; // print palette

const hexIn = (raw, name) => {
  let v = raw[name];
  for (let i = 0; i < 6 && v?.startsWith("var("); i++) v = raw[v.slice(6, -1)];
  if (!/^#[0-9a-f]{6}$/i.test(v ?? ""))
    throw new Error(`--${name} is not a solid hex colour: ${v}`);
  return v;
};
const lum = (h) => {
  const c = [1, 3, 5]
    .map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};

const TEXT = 4.5,
  UI = 3;
let bad = 0,
  total = 0;
const check = (label, raw, list) => {
  for (const [a, b, min] of list) {
    total++;
    const [x, y] = [lum(hexIn(raw, a)), lum(hexIn(raw, b))].sort(
      (p, q) => q - p,
    );
    const r = (x + 0.05) / (y + 0.05);
    if (r < min) {
      bad++;
      console.log(`FAIL ${label}${a} on ${b}: ${r.toFixed(2)} (needs ${min})`);
    }
  }
};

const page = [];
for (const fg of ["fg", "fg-body", "fg-muted", "fg-subtle", "link"])
  for (const bg of [
    "canvas",
    "canvas-deep",
    "raised",
    "surface",
    "surface-hover",
    "secondary",
    "secondary-hover",
  ])
    page.push([fg, bg, TEXT]);
for (const s of ["positive", "warning", "negative", "info"])
  page.push([s, `${s}-tint`, TEXT], [s, "raised", TEXT], [s, "canvas", TEXT]);
page.push(
  ["fg", "neutral-tint", TEXT],
  ["fg-muted", "neutral-tint", TEXT],
  ["fg", "selected", TEXT],
);
page.push(
  ["primary-fg", "primary", TEXT],
  ["primary-fg", "primary-hover", TEXT],
  ["secondary-fg", "secondary", TEXT],
  ["secondary-fg", "secondary-hover", TEXT],
);
page.push(
  ["fg-inverse", "accent", TEXT],
  ["fg-inverse", "negative", TEXT],
  ["fg-inverse", "fg", TEXT],
);
for (const c of [
  "chart-1",
  "chart-2",
  "chart-3",
  "chart-4",
  "chart-5",
  "chart-6",
])
  page.push([c, "canvas", UI], [c, "raised", UI]);
page.push(
  ["focus", "canvas", UI],
  ["focus", "raised", UI],
  ["accent", "raised", UI],
);
check("", base, page);
check("[print] ", paper, page);

const side = [];
for (const fg of [
  "fg",
  "fg-body",
  "fg-muted",
  "fg-subtle",
  "link",
  "positive",
  "warning",
])
  for (const bg of ["sidebar", "surface", "surface-hover", "raised"])
    side.push([fg, bg, TEXT]);
side.push(
  ["positive", "positive-tint", TEXT],
  ["warning", "warning-tint", TEXT],
  ["focus", "sidebar", UI],
);
check("[navy sidebar] ", navy, side);

console.log(`${total - bad} of ${total} pairs pass`);
process.exit(bad ? 1 : 0);
