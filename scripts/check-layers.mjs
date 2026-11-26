// Layer rules for the frontend: no server actions, no mock data, no server-only libraries in src.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const RULES = [
  [/^\s*["']use server["']/m, '"use server" (the NestJS API owns server logic)'],
  [/from\s+["']@\/(mock|data\/mock)(\/|["'])/, "import from @/mock or @/data/mock"],
  [/from\s+["'](drizzle-orm|pg|postgres|ioredis|bullmq|@aws-sdk\/[^"']+|server-only|node:fs|fs|@nestjs\/[^"']+)["']/, "server-only library"],
];

const files = [];
(function walk(d) {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(tsx?|mjs|jsx?)$/.test(n) && !/\.test\.ts$/.test(n)) files.push(p);
  }
})("src");

const bad = [];
for (const f of files) {
  const src = readFileSync(f, "utf8");
  for (const [re, why] of RULES) if (re.test(src)) bad.push(`${f}: ${why}`);
}
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
console.log(`check-layers: ${files.length} files ok`);
