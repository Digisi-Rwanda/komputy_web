// Layer rules: no server actions, no server-only libraries, and no fixtures or "not wired" stubs in runtime app code.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const RULES = [
  [/^\s*["']use server["']/m, '"use server" (the NestJS API owns server logic)', () => true],
  [/from\s+["'](drizzle-orm|pg|postgres|ioredis|bullmq|@aws-sdk\/[^"']+|server-only|node:fs|fs|@nestjs\/[^"']+)["']/, "server-only library", (f) => !/\.test\.ts$/.test(f)],
  // Fixtures stay for /app-kit and tests only.
  [/from\s+["'](@\/lib\/app\/(fixtures|fx\/[^"']+|data)|\.\.?\/(fixtures|fx\/[^"']+))["']/, "fixture import in runtime code", (f) => !/app-kit|\.test\.ts$|lib[\\/]app[\\/](fixtures|fx|data)/.test(f)],
  [/\bnotWired\b|Connects to the API in the next step|once the API is connected/, "unwired action", (f) => /components[\\/]app[\\/]screens/.test(f)],
];

const files = [];
const SKIP = new Set(["node_modules", ".next", ".git", "cache", "public"]);
(function walk(d) {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) { if (!SKIP.has(n)) walk(p); }
    else if (/\.(tsx?|mjs|jsx?)$/.test(n)) files.push(p);
  }
})(".");
const src = files.filter((f) => /^(app|components|lib)[\\/]/.test(f));

const bad = [];
for (const f of src) {
  const s = readFileSync(f, "utf8");
  for (const [re, why, applies] of RULES) if (applies(f) && re.test(s)) bad.push(`${f}: ${why}`);
}
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
console.log(`check-layers: ${src.length} files ok`);
