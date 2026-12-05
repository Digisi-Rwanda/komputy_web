// self-check: run `npx tsx lib/app/fx/module.test.ts`
import assert from "node:assert";
import { getCompare, snaps } from "./module.ts";
const near = (x: number, y: number) => assert(Math.abs(x - y) < 0.005, `${x} ≠ ${y}`);
for (const s of Object.values(snaps)) near(Object.values(s.segments).reduce((a, b) => a + b, 0), s.run.totalEcl!);
(async () => {
for (const [a, b] of [["RUN-0138", "RUN-0142"], ["RUN-0142", "RUN-0143"], ["RUN-0143", "RUN-0142"]]) {
  const c = await getCompare(a, b);
  near(c.pair!.movement.reduce((t, [, v]) => t + v, 0), c.b.run.totalEcl! - c.a.run.totalEcl!);
  const m = c.pair!.matrix;
  assert.equal(m.slice(0, 3).flat().reduce((t, x) => t + x[0], 0), c.a.run.loans, "A rows = A loans");
  assert.equal(m.flatMap((r) => r.slice(0, 3)).reduce((t, x) => t + x[0], 0), c.b.run.loans, "B cols = B loans");
}
console.log("ok");
})();
