// Procedural dotted mountain range: layered ridged-noise ridges, stippled, Komputy blue on transparent.
// usage: node scripts/terrain.mjs <out.webp> [width=2400] [height=1000] [seed=5]
import sharp from "sharp";
const [, , out, w = "2400", h = "1000", seedArg = "5"] = process.argv;
const W = +w, H = +h;
let seed = +seedArg;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const lattice = Array.from({ length: 4096 }, rnd);
const smooth = (t) => t * t * (3 - 2 * t);
const noise1 = (x) => { const i = Math.floor(x), f = smooth(x - i); const a = lattice[i & 4095], b = lattice[(i + 1) & 4095]; return a + (b - a) * f; };
const ridged = (x, oct = 6) => { let s = 0, amp = 0.5, f = 1; for (let o = 0; o < oct; o++) { const n = 1 - Math.abs(noise1(x * f + o * 17.3) * 2 - 1); s += n * n * amp; amp *= 0.5; f *= 2.1; } return s; };
// far → near layers: [baseline (fraction of H), amplitude, x-frequency, density, alpha]
const layers = [
  [0.5, 0.42, 2.2, 0.32, 0.5],
  [0.58, 0.30, 3.0, 0.42, 0.62],
  [0.72, 0.24, 4.2, 0.55, 0.8],
  [0.86, 0.16, 5.5, 0.7, 1.0],
];
const A = new Float32Array(W * H);
const DOT = 4; // grid pitch in px
layers.forEach(([base, amp, freq, dens, alpha], li) => {
  const off = li * 31.7;
  // envelope: big massif right of centre, gentle left
  const env = (u) => 0.35 + 0.95 * Math.exp(-Math.pow((u - 0.66) / 0.33, 2)) + 0.25 * Math.exp(-Math.pow((u - 0.12) / 0.2, 2));
  const ridgeY = (u) => H * (base - amp * env(u) * ridged(u * freq + off));
  for (let x = 0; x < W; x += DOT) {
    const u = x / W, top = ridgeY(u);
    const slope = (ridgeY(u + 0.002) - ridgeY(u - 0.002)) / (0.004 * W); // >0 descending to right
    for (let y = Math.max(0, Math.floor(top)); y < H; y += DOT) {
      const depth = (y - top) / (H * 0.35);          // 0 at ridge line
      const ridgeGlow = Math.exp(-depth * 9) * 0.9;  // crisp bright crest
      const shade = 0.25 + 0.5 * Math.max(0, Math.min(1, 0.5 - slope * 1.5)); // lit from left
      const texture = ridged(u * freq * 6 + y * 0.004 + off, 3);
      const p = dens * (ridgeGlow + shade * (0.45 + texture) * Math.max(0.15, 1 - depth * 0.9));
      if (rnd() > p) continue;
      const jx = x + Math.floor(rnd() * DOT), jy = y + Math.floor(rnd() * DOT);
      if (jx >= W || jy >= H) continue;
      const v = alpha * (0.45 + 0.55 * Math.min(1, ridgeGlow + shade));
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const o = Math.min(H - 1, jy + dy) * W + Math.min(W - 1, jx + dx); A[o] = Math.max(A[o], v); }
    }
  }
});
// fade bottom 10% so it melts into the next section
for (let y = Math.floor(H * 0.9); y < H; y++) { const k = 1 - (y - H * 0.9) / (H * 0.1); for (let x = 0; x < W; x++) A[y * W + x] *= k; }
const rgba = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) if (A[i] > 0) { rgba[i * 4] = 20; rgba[i * 4 + 1] = 184; rgba[i * 4 + 2] = 166; rgba[i * 4 + 3] = Math.round(255 * Math.min(1, A[i])); }
await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 85, alphaQuality: 95 }).toFile(out);
console.log("wrote", out);
